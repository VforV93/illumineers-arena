import type Socket from '../socket';
import type { LorcanaGameFormat, IGameWinHistory, IStatsMessageFormat, IBestOfThreeHistory } from '../LorcanaGameFormat';
import { Bo3SetEndedReason, MatchmakingType, StatsSaveStatus, StatsSource } from '../LorcanaGameFormat';
import { RematchMode } from '../LorcanaGameFormat';
import { GamesToWinMode } from '../LorcanaGameFormat';
import * as EnumHelpers from '../game/core/utils/EnumHelpers';
import type { CardDataGetter } from '../utils/cardData/CardDataGetter';
import type { DeckValidator } from '../utils/deck/DeckValidator';
import type { GameServer } from './GameServer';
import * as Contract from '../game/core/utils/Contract';
import fs from 'fs';
import path from 'path';
import { v4 as uuid } from 'uuid';
import { Deck } from '../utils/deck/Deck';
import type { User } from '../utils/user/User';
import type { IUser } from '../Settings';
import { getUserWithDefaultsSet } from '../Settings';
import type { IDeckValidationFailures } from '../utils/deck/DeckInterfaces';
import { ScoreType } from '../utils/deck/DeckInterfaces';
import type { GameConfiguration } from '../game/core/GameInterfaces';
import { logger } from '../logger';
import { GameMode } from '../GameMode';
import Game from '../game/core/Game';
import { GameChat } from '../game/core/chat/GameChat';
import { AlertType, GameEndReason, GameErrorSeverity } from '../game/core/Constants';
import type { Role } from '../utils/RoleUtils';
import type { Player } from '../game/core/Player';
import { formatBugReport } from '../utils/bugreport/BugReportFormatter';
import type { DiscordDispatcher } from '../game/core/DiscordDispatcher';
import type { IQueueFormatKey } from './QueueHandler';
import { SimpleActionTimer } from '../game/core/actionTimer/SimpleActionTimer';
import { PlayerTimeRemainingStatus } from '../game/core/actionTimer/IActionTimer';
import { getMongoDbServiceAsync } from '../services/MongoDBService';
import type { IBo3SetEndResultEntity, IGameRecordEntity, IPlayerSnapshot, IDeckStatsEntity, GameResult } from '../services/MongoDBInterfaces';
import { getRuntimeSettings } from '../runtimeSettings';
import { BOT_DECK_COLORS } from '../bot/BotDeckProvider';
import {
    createEmptyDeckStats,
    createEmptyStatBlock,
    findOrCreateBreakdown,
    findOrCreateMatchup,
    pruneRecentResults,
    updateByTurnRecord,
    updateStatBlock,
    updateWinStreak,
} from '../utils/stats/deckStatsHelpers';

const MAX_CHAT_MESSAGE_LENGTH = 500;

interface LobbySpectatorWrapper {
    id: string;
    username: string;
    state: 'connected' | 'disconnected';
    socket?: Socket;
    user?: User;
}

interface LobbyUserWrapper extends LobbySpectatorWrapper {
    avatar: string;
    cardback: string;
    state: 'connected' | 'disconnected';
    ready: boolean;
    deck?: Deck;
    deckValidationErrors?: IDeckValidationFailures;
    importDeckValidationErrors?: IDeckValidationFailures;
    reportedBugs: number;
    role: Role;
}

export interface RematchRequest {
    initiator?: string;
    mode: RematchMode;
}

/** Internal-only methods must not be invokable via `onLobbyMessage`'s `this[command]` dispatch. */
const DISALLOWED_LOBBY_COMMANDS = new Set([
    'clearBo3TransitionTimer',
    'cancelPendingFreeChatRequest',
    'resendPendingFreeChatRequestIfReconnectingUser',
    // Quick-match internals: must only run from GameServer / socket events, not `lobby` command dispatch.
    'markMatchmakingCanceled',
    'handleMatchmakingDisconnect',
    'handleMatchmakingAccept',
]);

export class Lobby {
    private static readonly MaxGameMessageErrors = 100;
    private static readonly Bo3TransitionCountdownSeconds = 10;

    private readonly _id: string;
    private _currentMatchId: string;
    private readonly _lobbyName: string;
    public readonly isPrivate: boolean;
    private readonly connectionLink?: string;
    private readonly gameChat: GameChat;
    private readonly cardDataGetter: CardDataGetter;
    private readonly deckValidator: DeckValidator;
    private readonly testGameBuilder?: any;
    private readonly server: GameServer;
    private readonly lobbyCreateTime: Date = new Date();
    private readonly previousAuthenticatedStatusByUser = new Map<string, boolean>();
    private readonly discordDispatcher: DiscordDispatcher;

    private game?: Game | null;
    public get isGameOngoing(): boolean {
        return this.hasOngoingGame();
    }

    public users: LobbyUserWrapper[] = [];
    // public spectators: LobbySpectatorWrapper[] = [];
    private lobbyOwnerId: string;
    public matchmakingType: MatchmakingType;
    public gameFormat: LorcanaGameFormat;
    private rematchRequest?: RematchRequest = null;
    private userLastActivity = new Map<string, Date>();
    private matchingCountdownText?: string;
    private matchingCountdownTimeoutHandle?: NodeJS.Timeout;
    private matchmakingCanceled = false;
    private gameStarting = false;
    private matchmakingAcceptedUserIds = new Set<string>();
    private usersLeftCount = 0;
    private gameMessageErrorCount = 0;
    private statsUpdateStatus = new Map<string, Map<StatsSource, IStatsMessageFormat>>();

    private winHistory: IGameWinHistory;
    private bo3NextGameConfirmedBy?: Set<string>;
    private bo3TransitionTimer?: NodeJS.Timeout;
    private bo3TransitionCountdownEndsAt?: number;
    private bo3LobbyReadyTimer?: SimpleActionTimer;
    private bo3LobbyLoadedAt?: Date;
    private bo3Transitioning = false;
    private freeChatEnabled = false;

    /** Set while a free-chat invite is pending; only the other player may call respondFreeChat. */
    private freeChatRequestInitiatorId: string | null = null;

    /** When true, this lobby hosts a bot game (no action timers, auto-start on connect) */
    public isBotGame = false;

    /** Player ID of the bot in a bot game, used to award the win on inactivity timeout */
    public botUserId: string | null = null;

    /** Inactivity watchdog for bot games: ends the game if no action occurs within the TTL */
    private static readonly BOT_GAME_INACTIVITY_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes
    private static readonly POST_GAME_CLEANUP_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

    private postGameCleanupTimer: NodeJS.Timeout | null = null;
    private botGameInactivityTimer: NodeJS.Timeout | null = null;

    /** Claim victory state: set when an action timer expires */
    private claimVictoryAvailable = false;
    private claimVictoryTargetPlayerId: string | null = null;
    private claimVictoryAutoForfeitTimer: NodeJS.Timeout | null = null;

    private persistedGameIds = new Set<string>();

    /**
     * Buffers per-game results for Bo3 matches. Applied only when the match is definitively
     * complete. If the server crashes between games these are intentionally discarded.
     */
    private bo3PendingGameStats: { p1Score: ScoreType; p2Score: ScoreType; p1WasOtp: boolean }[] = [];

    public constructor(
        lobbyName: string,
        matchmakingType: MatchmakingType,
        gameFormat: LorcanaGameFormat,
        gamesToWinMode: GamesToWinMode,
        cardDataGetter: CardDataGetter,
        deckValidator: DeckValidator,
        gameServer: GameServer,
        discordDispatcher: DiscordDispatcher,
        testGameBuilder?: any
    ) {
        Contract.assertTrue(
            [MatchmakingType.Custom, MatchmakingType.Private, MatchmakingType.Quick, MatchmakingType.Bot].includes(matchmakingType),
            `Lobby game type ${matchmakingType} doesn't match any MatchmakingType values`
        );
        this._id = uuid();
        this._currentMatchId = uuid();
        this._lobbyName = lobbyName || `Game #${this._id.substring(0, 6)}`;
        this.gameChat = new GameChat(() => this.sendLobbyState());
        this.connectionLink = (matchmakingType !== MatchmakingType.Quick && matchmakingType !== MatchmakingType.Bot) ? this.createLobbyLink() : null;
        this.isPrivate = matchmakingType === MatchmakingType.Private || matchmakingType === MatchmakingType.Bot;
        this.matchmakingType = matchmakingType;
        this.cardDataGetter = cardDataGetter;
        this.testGameBuilder = testGameBuilder;
        this.deckValidator = deckValidator;
        this.gameFormat = gameFormat;
        this.server = gameServer;
        this.discordDispatcher = discordDispatcher;

        switch (gamesToWinMode) {
            case GamesToWinMode.BestOfOne:
                this.setBo1History();
                break;
            case GamesToWinMode.BestOfThree:
                this.initializeBo3History();
                break;
            default:
                Contract.fail(`Invalid games to win mode: ${gamesToWinMode}`);
        }
    }

    public get id(): string {
        return this._id;
    }

    public get name(): string {
        return this._lobbyName;
    }

    public get format(): LorcanaGameFormat {
        return this.gameFormat;
    }

    public get gamesToWinMode(): GamesToWinMode {
        return this.winHistory.gamesToWinMode;
    }

    public get queueFormatKey(): IQueueFormatKey {
        return { LorcanaFormat: this.format, gamesToWinMode: this.gamesToWinMode };
    }

    private get useActionTimers(): boolean {
        if (this.isBotGame) {
            return false;
        }
        return (
            (this.matchmakingType === MatchmakingType.Quick || this.matchmakingType === MatchmakingType.Custom) &&
            (process.env.ENVIRONMENT !== 'development' || process.env.USE_LOCAL_ACTION_TIMER === 'true')
        );
    }

    public getGame(): Game | undefined {
        return this.game;
    }

    public async startBotGameAsync(): Promise<void> {
        if (this.users.length !== 2) {
            throw new Error(`Cannot start bot game: expected 2 users, got ${this.users.length}`);
        }
        // Mark both users as ready so startGameAsync proceeds
        this.users.forEach((u) => u.ready = true);
        await this.startGameAsync();
    }

    private setBo1History(winnerId?: string): void {
        this.winHistory = {
            gamesToWinMode: GamesToWinMode.BestOfOne,
            lastWinnerId: winnerId
        };
    }

    private initializeBo3History(bo1WinnerId?: string): void {
        this.winHistory = {
            gamesToWinMode: GamesToWinMode.BestOfThree,
            currentGameNumber: bo1WinnerId ? 2 : 1,
            winnerIdsInOrder: bo1WinnerId ? [bo1WinnerId] : []
        };

        this.bo3NextGameConfirmedBy = new Set<string>();
        // this.initializeBo3LobbyReadyTimer(); // This is currently disabled as Bo3 doesn't have Lobby.
    }

    /**
     * Counts wins per player from an array of winner IDs.
     * @param winnerIds Array of player IDs who won each game, or 'draw' for drawn games
     * @returns Record mapping player IDs to their win counts
     */
    private countWinsPerPlayer(winnerIds: (string | 'draw')[]): Record<string, number> {
        const winsPerPlayer: Record<string, number> = {};
        for (const winnerId of winnerIds) {
            if (winnerId !== 'draw') {
                winsPerPlayer[winnerId] = (winsPerPlayer[winnerId] || 0) + 1;
            }
        }
        return winsPerPlayer;
    }

    private getLastGameWinnerId(): string | 'draw' | undefined {
        if (this.winHistory.gamesToWinMode === GamesToWinMode.BestOfOne) {
            return this.winHistory.lastWinnerId;
        }

        const bo3History = this.winHistory as IBestOfThreeHistory;
        if (bo3History.winnerIdsInOrder.length === 0) {
            return undefined;
        }
        return bo3History.winnerIdsInOrder[bo3History.winnerIdsInOrder.length - 1];
    }

    private getPlayerDeckId(player: Player): string | undefined {
        return player.lobbyDeck?.id ?? player.lobbyDeck?.originalDeckList?.deckID;
    }

    private getBo3SetEndResultSnapshot(): IBo3SetEndResultEntity | undefined {
        Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);
        const bo3History = this.winHistory as IBestOfThreeHistory;

        if (bo3History.setEndResult) {
            return {
                endedReason: bo3History.setEndResult.endedReason,
                concedingPlayerId: (bo3History.setEndResult as any).concedingPlayerId,
                timeoutPlayerId: (bo3History.setEndResult as any).timeoutPlayerId
            };
        }

        const winsPerPlayer = this.countWinsPerPlayer(bo3History.winnerIdsInOrder);
        const hasWinner = Object.values(winsPerPlayer).some((wins) => wins >= 2);
        if (hasWinner) {
            return { endedReason: Bo3SetEndedReason.WonTwoGames };
        }

        return undefined;
    }

    /**
     * Get win history data formatted for the frontend client
     */
    private getWinHistoryForClient() {
        if (this.winHistory.gamesToWinMode === GamesToWinMode.BestOfOne) {
            return {
                gamesToWinMode: this.winHistory.gamesToWinMode,
                lastWinnerId: this.winHistory.lastWinnerId
            };
        }

        // Bo3 mode
        const winsPerPlayer = this.countWinsPerPlayer(this.winHistory.winnerIdsInOrder);

        // Ensure all players are included in winsPerPlayer, even if they have 0 wins
        if (this.winHistory.playerNames) {
            for (const playerId of Object.keys(this.winHistory.playerNames)) {
                if (!(playerId in winsPerPlayer)) {
                    winsPerPlayer[playerId] = 0;
                }
            }
        }

        // Dynamically determine setEndResult based on current win counts (supports undo scenarios)
        // If someone has 2 wins, the set is won - return WonTwoGames result
        // Otherwise, use the stored setEndResult (which may indicate concede/timeout)
        const hasWinner = Object.values(winsPerPlayer).some((wins) => wins >= 2);
        const setEndResult = hasWinner
            ? { endedReason: Bo3SetEndedReason.WonTwoGames }
            : this.winHistory.setEndResult;

        return {
            gamesToWinMode: this.winHistory.gamesToWinMode,
            currentGameNumber: this.winHistory.currentGameNumber,
            winsPerPlayer,
            setEndResult,
            playerNames: this.winHistory.playerNames
        };
    }

    public getLobbyState(user: LobbyUserWrapper): any {
        return {
            id: this._id,
            lobbyName: this._lobbyName,
            users: this.users.map((u) => this.buildLobbyUserData(u, user?.id === u.id)),
            spectators: {},  // Not supported yet
            gameOngoing: !!this.game,
            gameChat: this.gameChat,
            lobbyOwnerId: this.lobbyOwnerId,
            isPrivate: this.isPrivate,
            connectionLink: this.connectionLink,
            gameType: this.matchmakingType,
            isBotGame: this.isBotGame,
            gameFormat: this.gameFormat,
            rematchRequest: this.rematchRequest,
            matchingCountdownText: this.matchingCountdownText,
            winHistory: this.getWinHistoryForClient(),
            hasConfirmedNextGame: this.gamesToWinMode === GamesToWinMode.BestOfThree && user
                ? this.bo3NextGameConfirmedBy?.has(user.id) ?? false
                : undefined,
            bo3Transitioning: this.bo3Transitioning,
            proceedToNextGameCountdownEndsAt: this.bo3TransitionCountdownEndsAt,
            sideboardTimeoutStatus: this.bo3LobbyReadyTimer?.timeRemainingStatus,
            freeChatEnabled: this.freeChatEnabled,
        };
    }

    private buildLobbyUserData(user: LobbyUserWrapper, fullData = false) {
        const authenticatedStatus = user.socket?.user.isDevTestUser() || user.socket?.user.isAuthenticatedUser();

        const previousAuthenticatedStatus = this.previousAuthenticatedStatusByUser.get(user.id);
        if (previousAuthenticatedStatus != null && previousAuthenticatedStatus !== authenticatedStatus) {
            const prevAuthProps = { authenticated: previousAuthenticatedStatus, username: user.username };
            const newAuthProps = { authenticated: authenticatedStatus, username: user.socket.user.getUsername() };

            logger.warn(`Lobby: user ${user.id} authentication status changed. Previous value: ${JSON.stringify(prevAuthProps)}, new value: ${JSON.stringify(newAuthProps)}`, { lobbyId: this.id, userId: user.id });
        }

        this.previousAuthenticatedStatusByUser.set(user.id, authenticatedStatus);

        const basicData = {
            id: user.id,
            username: user.username,
            avatar: user.avatar,
            cardback: user.cardback,
            state: user.state,
            ready: user.ready,
            role: user.role,
            authenticated: authenticatedStatus,
            chatDisabled: false, // user.socket?.user.getModeration()?.moderationType === ModerationType.Mute || user.id === this.userWhoMutedChat,
        };

        const extendedData = fullData ? {
            deck: user.deck?.getDecklist(),
            reportedBugs: user.reportedBugs,
            deckErrors: user.deckValidationErrors,
            importDeckErrors: user.importDeckValidationErrors,
            unimplementedCards: this.deckValidator.getUnimplementedCardsInDeck(user.deck?.getDecklist()),
            minDeckSize: 60,  // user.deck?.base.id ? this.deckValidator.getMinimumSideboardedDeckSize(user.deck?.base.id, this.allow30CardsInMainBoard) : 50,
        } : {
            deck: user.deck?.getDecklist(),  // getLeaderBase(),  TODO: maybe return a summery
        };

        return { ...basicData, ...extendedData };
    }

    public getLastActivityForUser(userId: string): Date | null {
        return this.userLastActivity.get(userId);
    }

    private createLobbyLink(): string {
        return process.env.ENVIRONMENT === 'development'
            ? `http://localhost:3000/lobby?lobbyId=${this._id}`
            : `https://illumineers-arena.ink/lobby?lobbyId=${this._id}`;
    }

    private updateUserLastActivity(id: string): void {
        // if we received a message we know the user is connected
        this.getUser(id).state = 'connected';

        const now = new Date();
        this.userLastActivity.set(id, now);

        if (this.game) {
            this.game.onPlayerAction(id);
        }
    }

    public hasPlayer(id: string) {
        return this.users.some((u) => u.id === id);
    }

    public createLobbyUser(user: User, decklist = null): void {
        const existingUser = this.users.find((u) => u.id === user.getId());
        const deck = decklist ? new Deck(decklist, this.cardDataGetter) : null;
        if (existingUser) {
            existingUser.deck = deck;
            return;
        }

        const { avatar, cardback } = user.getPreferences();

        this.users.push(({
            id: user.getId(),
            cardback: cardback,
            avatar: avatar,
            username: user.getUsername(),
            state: null,
            ready: false,
            socket: null,
            deckValidationErrors: deck ? this.deckValidator.validateInternalDeck(deck.getDecklist(), this.gameFormat) : {},
            deck,
            reportedBugs: 0,
            role: user.getRole(),
            user,
        }));
        logger.info(`Lobby: creating username: ${user.getUsername()}, id: ${user.getId()} and adding to users list (${this.users.length} user(s))`, { lobbyId: this.id, userName: user.getUsername(), userId: user.getId() });
        this.gameChat.addMessage(`${user.getUsername()} has created and joined the lobby`);

        this.updateUserLastActivity(user.getId());
    }

    private checkUpdateSocket(user: LobbyUserWrapper | LobbySpectatorWrapper, socket: Socket): void {
        // clean up disconnect handlers on the old socket before removing it
        if (user.socket && user.socket.id !== socket.id) {
            user.socket.removeEventsListeners(['disconnect']);
            user.socket.disconnect();
        }
        user.socket = socket;
    }

    public async addLobbyUserAsync(user: User, socket: Socket): Promise<void> {
        const existingUser = this.users.find((u) => u.id === user.getId());

        Contract.assertFalse(!existingUser && this.isFilled(), `Attempting to add user ${user.getId()} to lobby ${this.id}, but the lobby already has ${this.users.length} users`);

        // Drop any prior lobby-bound handlers before re-attaching to this lobby.
        // `matchmakingAccept` / `requeue` are not cleared by the old `game`+`lobby`
        // branch alone; after a Quick requeue they would still fire the defunct
        // lobby instance and block re-registration here (`eventContainsListener`).
        if (
            socket.eventContainsListener('game') ||
            socket.eventContainsListener('lobby') ||
            socket.eventContainsListener('matchmakingAccept') ||
            socket.eventContainsListener('requeue')
        ) {
            socket.removeEventsListeners(['game', 'lobby', 'matchmakingAccept', 'requeue']);
        }

        socket.registerEvent('game', (socket, command, ...args) => this.onGameMessage(socket, command, ...args));
        socket.registerEvent('lobby', (socket, command, ...args) => this.onLobbyMessage(socket, command, ...args));

        if (existingUser) {
            existingUser.state = 'connected';
            this.checkUpdateSocket(existingUser, socket);
            this.resendPendingFreeChatRequestIfReconnectingUser(user.getId());
            logger.info(`Lobby: setting state to connected for existing user ${user.getId()} with socket id ${socket.id}`, { lobbyId: this.id, userName: user.getUsername(), userId: user.getId() });
        } else {
            const { avatar, cardback } = user.getPreferences();
            this.users.push({
                id: user.getId(),
                cardback: cardback,
                avatar: avatar,
                username: user.getUsername(),
                state: 'connected',
                ready: false,
                socket,
                reportedBugs: 0,
                role: user.getRole(),
                user,
            });
            logger.info(`Lobby: adding username: ${user.getUsername()}, id: ${user.getId()}, socket id: ${socket.id} to users list (${this.users.length} user(s))`, { lobbyId: this.id, userName: user.getUsername(), userId: user.getId() });
            this.gameChat.addMessage(`${user.getUsername()} has joined the lobby`);
        }

        this.updateUserLastActivity(user.getId());

        // if the game is already going, send game state and stop here
        if (this.game) {
            this.sendGameState(this.game);
            this.sendLobbyState();
            return Promise.resolve();
        }

        if (this.matchmakingType === MatchmakingType.Quick) {
            if (!socket.eventContainsListener('requeue')) {
                socket.registerEvent(
                    'requeue',
                    () => {
                        if (!existingUser?.deck || !existingUser.deck.originalDeckList) {
                            logger.error(`Lobby: Cannot requeue user ${user.getId()} - no deck found`, { lobbyId: this.id, userId: user.getId() });
                            socket.send('connection_error', 'Unable to requeue: deck not found');
                            return;
                        }
                        this.server.requeueUser(socket, this.queueFormatKey, user, existingUser.deck.originalDeckList);
                    }
                );
            }

            if (!socket.eventContainsListener('matchmakingAccept')) {
                socket.registerEvent('matchmakingAccept', () => this.handleMatchmakingAccept(user.getId()));
            }

            if (this.matchingCountdownTimeoutHandle == null) {
                await this.quickLobbyCountdownAsync();
            }

            this.sendLobbyState();

            return Promise.resolve();
        }

        // do a check to make sure that the lobby owner is still registered in the lobby. if not, set the incoming user as the new lobby owner.
        if (this.server.getUserLobbyId(this.lobbyOwnerId) !== this.id) {
            logger.warn(`Lobby: owner ${this.lobbyOwnerId} is not in the lobby, setting new lobby owner to ${user.getId()}`, { lobbyId: this.id, userName: user.getUsername(), userId: user.getId() });
            this.removeUser(this.lobbyOwnerId);
            this.lobbyOwnerId = user.getId();
        }

        this.sendLobbyState();

        return Promise.resolve();
    }

    // ── Quick-match countdown & accept/decline/disconnect ────────────────
    // All of the methods in this section coordinate the match-found phase of
    // a Quick lobby: the 10s visible countdown, the accept-early shortcut, the
    // decline / opponent-disconnect cancel path, and the requeue handoff.

    /**
     * Defer quick-match `startGameAsync` so I/O callbacks (decline / disconnect)
     * queued ahead of this tick can run first — same ordering fix as the countdown
     * expiry path and the accept-early shortcut.
     */
    private scheduleDeferredQuickMatchGameStart(): void {
        setImmediate(() => {
            if (
                this.matchmakingCanceled ||
                this.game ||
                this.gameStarting ||
                this.users.length < 2 ||
                !this.users.every((u) => u.state === 'connected')
            ) {
                return;
            }
            void this.startGameAsync();
        });
    }

    private quickLobbyCountdownAsync(remainingSeconds = 10) {
        // Stop immediately if a player declined / the lobby was canceled between ticks.
        if (this.matchmakingCanceled || this.game) {
            return Promise.resolve();
        }

        if (remainingSeconds > -1) {
            this.matchingCountdownText = `Starts in ${remainingSeconds}`;
        } else if (remainingSeconds > -4) {
            this.matchingCountdownText = 'Waiting for opponent to connect...';


            if (this.users.length === 2 && this.users.every((u) => u.state === 'connected')) {
                this.scheduleDeferredQuickMatchGameStart();
                return Promise.resolve();
            }

            this.sendLobbyState(true);
        } else {
            logger.warn('Lobby: both users failed to connect within 3s, removing lobby and requeuing users', { lobbyId: this.id });
            this.server.removeLobby(this);
            return Promise.resolve();
        }

        this.matchingCountdownTimeoutHandle =
            this.buildSafeTimeout(() => this.quickLobbyCountdownAsync(remainingSeconds - 1), 1000, 'Lobby: error during quick lobby countdown');

        this.sendLobbyState(true);
        return Promise.resolve();
    }

    public markMatchmakingCanceled(): void {
        this.matchmakingCanceled = true;
        if (this.matchingCountdownTimeoutHandle) {
            clearTimeout(this.matchingCountdownTimeoutHandle);
            this.matchingCountdownTimeoutHandle = undefined;
        }
    }

    public handleMatchmakingAccept(userId: string): void {
        if (this.matchmakingType !== MatchmakingType.Quick || this.matchmakingCanceled || this.game) {
            return;
        }
        if (!this.users.some((u) => u.id === userId)) {
            return;
        }

        this.matchmakingAcceptedUserIds.add(userId);

        const everyoneAccepted = this.users.length === 2 &&
          this.users.every((u) => this.matchmakingAcceptedUserIds.has(u.id));
        const everyoneConnected = this.users.every((u) => u.state === 'connected');

        if (!everyoneAccepted || !everyoneConnected) {
            return;
        }

        // Both players accepted and are connected — start now instead of waiting for the
        // countdown to reach zero. Clear the countdown timer so no stale tick can run.
        if (this.matchingCountdownTimeoutHandle) {
            clearTimeout(this.matchingCountdownTimeoutHandle);
            this.matchingCountdownTimeoutHandle = undefined;
        }
        this.scheduleDeferredQuickMatchGameStart();
    }

    /**
     * Handle the remaining player(s) in a Quick lobby after a matched opponent
     * has dropped (unintentional disconnect OR decline). Announces the reason,
     * requeues anyone still holding a deck after a short grace delay, then
     * removes the lobby. Called by `GameServer.handleIntentionalDisconnect` for
     * declines and by the matchmaking disconnect timeout path for drops.
     */
    public handleMatchmakingDisconnect(reason: 'declined' | 'disconnected' = 'disconnected') {
        if (this.matchmakingType !== MatchmakingType.Quick) {
            logger.error('Lobby: attempting to use quick lobby disconnect on non-quick lobby', { lobbyId: this.id });
            return;
        }

        if (this.game) {
            return;
        }

        if (this.matchingCountdownTimeoutHandle) {
            clearTimeout(this.matchingCountdownTimeoutHandle);
        }

        this.matchingCountdownText = reason === 'declined'
            ? 'Opponent declined, re-entering queue'
            : 'Opponent has disconnected, re-entering queue';
        this.sendLobbyState();

        this.buildSafeTimeout(() => {
            for (const user of this.users) {
                if (reason === 'declined') {
                    logger.info(`Lobby: requeueing user ${user.id} after opponent declined match`);
                } else {
                    logger.info(`Lobby: requeueing user ${user.id} after matched user disconnected`);
                }
                if (!user.deck || !user.deck.originalDeckList) {
                    logger.error(`Lobby: Cannot requeue user ${user.id} - no deck found`, { lobbyId: this.id, userId: user.id });
                    user.socket.send('connection_error', 'Unable to requeue: deck not found');
                    continue;
                }
                this.server.requeueUser(user.socket, this.queueFormatKey, user.socket.user, user.deck.originalDeckList);
                user.socket.send('matchmakingFailed', reason === 'declined' ? 'Opponent declined' : 'Player disconnected');
            }

            this.server.removeLobby(this);
        },
        2000, 'Lobby: error requeueing user after disconnect');
    }

    // ── End quick-match countdown section ────────────────────────────────

    private async setReadyStatus(socket: Socket, ...args): Promise<void> {
        Contract.assertTrue(args.length === 1 && typeof args[0] === 'boolean', 'Ready status arguments aren\'t boolean or present');
        const currentUser = this.users.find((u) => u.id === socket.user.getId());
        if (!currentUser) {
            return;
        }
        currentUser.ready = args[0];
        logger.info(`Lobby: user ${currentUser.username} set ready status: ${args[0]}`, { lobbyId: this.id, userName: currentUser.username, userId: currentUser.id });
        this.gameChat.addAlert(AlertType.ReadyStatus, `${currentUser.username} is ${args[0] ? 'ready to start' : 'not ready to start'}`);
        this.updateUserLastActivity(currentUser.id);

        // For Bo3 games after game 1, manage the lobby ready timer based on ready state
        this.manageBo3LobbyReadyTimer();

        // For Bo3 games after game 1, automatically start when both players are ready
        if (
            this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree &&
            this.winHistory.currentGameNumber > 1 &&
            this.users.length === 2 &&
            this.users.every((u) => u.ready)
        ) {
            await this.startGameAsync();
        }
    }

    /**
     * Manages the Bo3 lobby ready timer based on player ready state.
     * - Starts the timer when the first player readies up
     * - Stops the timer if both players become unready
     * - Timer duration is dynamic: default 30s, but guarantees minimum 60s from lobby load
     */
    private manageBo3LobbyReadyTimer(): void {
        if (
            this.winHistory.gamesToWinMode !== GamesToWinMode.BestOfThree ||
            this.winHistory.currentGameNumber <= 1 ||
            !this.bo3LobbyReadyTimer
        ) {
            return;
        }

        const readyCount = this.users.filter((u) => u.ready).length;

        if (readyCount === 0 && this.bo3LobbyReadyTimer.isRunning) {
            // Both players unready - stop the timer
            this.bo3LobbyReadyTimer.stop();
            this.gameChat.addAlert(AlertType.Notification, 'Timer stopped. It will be reset when a player is ready.');
            logger.info('Lobby: Bo3 lobby ready timer stopped - no players ready', { lobbyId: this.id });
        } else if (readyCount === 1 && !this.bo3LobbyReadyTimer.isRunning) {
            // First player ready - calculate dynamic timer duration
            // Default: 30 seconds, but guarantee minimum 60 seconds from lobby load
            const defaultDurationSeconds = 30;
            const minimumTotalSeconds = 60;
            const elapsedSeconds = this.bo3LobbyLoadedAt
                ? Math.floor((Date.now() - this.bo3LobbyLoadedAt.getTime()) / 1000)
                : 0;
            const timerDurationSeconds = Math.max(defaultDurationSeconds, minimumTotalSeconds - elapsedSeconds);

            this.bo3LobbyReadyTimer.start(timerDurationSeconds);
            this.gameChat.addAlert(AlertType.Notification, `Timer started. Both players must be readied within ${timerDurationSeconds} seconds.`);
            logger.info(`Lobby: Bo3 lobby ready timer started with ${timerDurationSeconds}s - first player ready`, { lobbyId: this.id, elapsedSeconds, timerDurationSeconds });
        }

        this.sendLobbyState();
    }

    private sendChatMessage(socket: Socket, ...args) {
        const existingUser = this.users.find((u) => u.id === socket.user.getId());
        Contract.assertNotNullLike(existingUser, `Unable to find user with id ${socket.user.getId()} in lobby ${this.id}`);
        Contract.assertTrue(args.length === 1 && typeof args[0] === 'string', 'Chat message arguments are not present or not of type string');
        if (!existingUser) {
            return;
        }

        if (args[0].length > MAX_CHAT_MESSAGE_LENGTH) {
            return;
        }

        logger.info(`Lobby: user ${existingUser.username} sent chat message: ${args[0]}`, { lobbyId: this.id, userName: existingUser.username, userId: existingUser.id });
        this.gameChat.addChatMessage(existingUser, args[0]);
        this.sendLobbyState();
    }

    private requestFreeChat(socket: Socket): void {
        if (this.freeChatEnabled) {
            return;
        }

        if (this.freeChatRequestInitiatorId != null) {
            return;
        }

        const userId = socket.user.getId();
        const opponent = this.users.find((u) => u.id !== userId);
        if (!opponent?.socket || opponent.state !== 'connected') {
            return;
        }

        this.freeChatRequestInitiatorId = userId;
        opponent.socket.send('freeChatRequest');
    }

    /**
     * After reconnect, `checkUpdateSocket` replaces the user's socket before the old socket's
     * disconnect runs; `setUserDisconnected` then ignores that disconnect (stale socket id), so the
     * one-shot `freeChatRequest` is never cleared and must be delivered again on the new socket.
     */
    private resendPendingFreeChatRequestIfReconnectingUser(userId: string): void {
        const initiatorId = this.freeChatRequestInitiatorId;
        if (this.freeChatEnabled || initiatorId == null || userId === initiatorId) {
            return;
        }
        const responder = this.users.find((u) => u.id === userId);
        responder?.socket?.send('freeChatRequest');
    }

    private respondFreeChat(socket: Socket, accepted: boolean): void {
        if (this.freeChatEnabled) {
            return;
        }

        const initiatorId = this.freeChatRequestInitiatorId;
        if (initiatorId == null) {
            return;
        }

        const responderId = socket.user.getId();
        if (responderId === initiatorId) {
            return;
        }

        this.freeChatRequestInitiatorId = null;

        const initiator = this.users.find((u) => u.id === initiatorId);

        if (accepted) {
            this.freeChatEnabled = true;
            if (this.game) {
                this.game.addAlert(AlertType.Notification, 'Chat is now open for both players.');
            } else {
                this.gameChat.addAlert(AlertType.Notification, 'Chat is now open for both players.');
            }
        } else {
            if (this.game) {
                this.game.addAlert(AlertType.Notification, 'Free chat request was declined.');
            } else {
                this.gameChat.addAlert(AlertType.Notification, 'Free chat request was declined.');
            }
        }

        if (initiator?.socket) {
            initiator.socket.send('freeChatResponse', { accepted });
        }

        this.sendLobbyState();
    }

    /**
     * Cancels a pending free-chat request triggered by `leavingUserId` disconnecting or leaving,
     * and notifies the other player so their UI is not left in a waiting state.
     */
    private cancelPendingFreeChatRequest(leavingUserId: string): void {
        if (this.freeChatRequestInitiatorId == null) {
            return;
        }

        const initiatorId = this.freeChatRequestInitiatorId;
        this.freeChatRequestInitiatorId = null;

        if (initiatorId !== leavingUserId) {
            // Responder left/disconnected — notify initiator so they are not stuck waiting.
            const initiator = this.users.find((u) => u.id === initiatorId);
            initiator?.socket?.send('freeChatResponse', { accepted: false });
        } else {
            // Initiator left/disconnected — notify responder so the pending prompt can dismiss.
            const responder = this.users.find((u) => u.id !== initiatorId);
            responder?.socket?.send('freeChatResponse', { accepted: false });
        }
    }

    private requestRematch(socket: Socket, ...args: any[]): void {
        Contract.assertTrue(args.length === 1, 'Expected rematch mode argument but argument length is: ' + args.length);

        // Convert and validate the mode is a valid RematchMode value (throws if invalid)
        const mode = EnumHelpers.checkConvertToEnum(args[0], RematchMode)[0];

        // Validate mode transitions based on current game mode
        switch (this.gamesToWinMode) {
            case GamesToWinMode.BestOfOne:
                Contract.assertTrue(mode === RematchMode.Regular || mode === RematchMode.Reset || mode === RematchMode.Bo1ConvertToBo3);
                break;
            case GamesToWinMode.BestOfThree:
                // Bo3 mode - only NewBo3 is allowed for rematch (regular/reset should use proceedToNextBo3Game)
                Contract.assertTrue(mode === RematchMode.NewBo3);
                break;
            default:
                Contract.fail(`Unknown games to win mode: ${this.gamesToWinMode}`);
        }

        const user = this.getUser(socket.user.getId());

        // Set the rematch request property (allow only one request at a time)
        if (!this.rematchRequest) {
            this.rematchRequest = {
                initiator: user.id,
                mode,
            };
            logger.info(`Lobby: user ${socket.user.getId()} requested a rematch (${mode})`, { lobbyId: this.id, userName: user.username, userId: user.id });

            let alertMessage: string;
            switch (mode) {
                case RematchMode.Reset:
                    alertMessage = `${user.username} has requested a quick rematch!`;
                    break;
                case RematchMode.Bo1ConvertToBo3:
                    alertMessage = `${user.username} has requested to convert to a best-of-three match!`;
                    break;
                case RematchMode.NewBo3:
                    alertMessage = `${user.username} has requested a new best-of-three match!`;
                    break;
                case RematchMode.Regular:
                    alertMessage = `${user.username} has requested a rematch!`;
                    break;
                default:
                    Contract.fail(`Unknown rematch mode: ${mode}`);
            }

            if (this.game) {
                this.game.addAlert(AlertType.Notification, alertMessage);
            } else {
                this.gameChat.addAlert(AlertType.Notification, alertMessage);
            }
        }
        this.sendLobbyState();
    }

    private rematch() {
        this._currentMatchId = uuid();
        const mode = this.rematchRequest?.mode;

        // Clear the rematch request and reset the game.
        this.rematchRequest = null;
        this.clearPostGameCleanupTimer();
        this.game = null;
        if (this.matchmakingType === MatchmakingType.Quick) {
            this.matchmakingType = MatchmakingType.Custom;
        }

        // Handle win history based on rematch mode
        switch (mode) {
            case RematchMode.Bo1ConvertToBo3: {
                // Convert Bo1 to Bo3, using previous winner as first game result
                Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfOne, 'Cannot convert to Bo3 from non-Bo1 mode');
                const previousWinnerId = this.winHistory.lastWinnerId;
                this.initializeBo3History(previousWinnerId);
                break;
            }
            case RematchMode.NewBo3:
                // Start a fresh Bo3 set
                this.initializeBo3History();
                break;
            case RematchMode.Regular:
            case RematchMode.Reset:
                // Keep existing win history mode (Bo1 stays Bo1)
                // For Bo1, lastWinnerId is already set by handleGameEnd
                // Clear Bo3 confirmation tracking since we're staying in Bo1
                this.bo3NextGameConfirmedBy = undefined;
                break;
            case undefined:
                // No mode specified (shouldn't happen, but handle gracefully)
                break;
            default:
                Contract.fail(`Unknown rematch mode: ${mode}`);
        }

        // Clear the 'ready' state for all users.
        this.users.forEach((user) => {
            user.ready = false;
        });
        this.sendLobbyState();
    }

    /** Best-of-Three: mark current user as "ready for next game". When both have confirmed, clear game and increment game number. */
    /**
     * RPC method for proceeding to the next game in a Bo3 set.
     * Both players must call this method to confirm they are ready to proceed.
     * The winner is determined server-side from the game state.
     */
    private async proceedToNextBo3Game(socket: Socket): Promise<void> {
        Contract.assertTrue(this.gamesToWinMode === GamesToWinMode.BestOfThree);
        Contract.assertNotNullLike(this.game, 'Cannot proceed to next game when no game exists');
        Contract.assertTrue(this.game.finishedAt != null, 'Cannot proceed to next game when current game has not finished');
        Contract.assertNotNullLike(this.bo3NextGameConfirmedBy, 'Bo3 confirmation tracking not initialized');

        const userId = socket.user.getId();
        const user = this.getUser(userId);

        // Add this user to the confirmed set
        this.bo3NextGameConfirmedBy.add(userId);
        logger.info(`Lobby: user ${user.username} confirmed proceeding to next Bo3 game`, { lobbyId: this.id, userName: user.username, userId: user.id });

        // Send game message so opponent can see this player confirmed
        this.game.addMessage('{0} is ready to proceed to the next game.', this.game.getPlayerById(userId));

        // Check if both players have confirmed
        if (this.bo3NextGameConfirmedBy.size >= 2) {
            await this.transitionToNextBo3Game('Both players confirmed');
        } else {
            this.gameChat.addAlert(AlertType.Notification, `${user.username} is ready for the next game.`);
            this.sendLobbyState();
        }
    }

    /**
     * Concedes the entire Bo3 set. If there's an active game, it will be conceded first.
     * This records the set as conceded by the player.
     */
    private concedeBo3(socket: Socket): void {
        const userId = socket.user.getId();
        this.concedeBo3ByUserId(userId);
    }

    /**
     * Core implementation for conceding a Bo3 set by user ID.
     * Can be called from RPC (via concedeBo3) or internally (e.g., from removeUser).
     */
    private concedeBo3ByUserId(userId: string): void {
        Contract.assertFalse(
            this.gamesToWinMode === GamesToWinMode.BestOfOne,
            'Cannot concede Bo3 set when in Bo1 mode'
        );
        Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);

        const user = this.getUser(userId);

        // If there's an active game that hasn't finished, concede it first
        if (this.game && this.game.finishedAt == null) {
            this.game.concede(userId);
        }

        // Only mark as conceded if the set isn't already decided
        if (!this.winHistory.setEndResult) {
            // Record that this player conceded the set
            this.winHistory.setEndResult = {
                endedReason: Bo3SetEndedReason.Concede,
                concedingPlayerId: userId
            };
        }

        // If there is no active game the concession only lives in memory — persist it to DB
        // so the aggregation can correctly attribute the match winner.
        if (!this.game || this.game.finishedAt != null) {
            this.persistBo3MatchEndResultAsync().catch((error) => {
                logger.error(`Lobby ${this.id}: Failed to persist Bo3 match end result`, {
                    error: { message: error.message, stack: error.stack },
                    lobbyId: this.id,
                });
            });
            // Update deck-level match stats (game stats were already recorded when each game ended;
            // here we only need to add the match win/loss that was missing).
            this.updateBo3ConcessionMatchStatsAsync(userId).catch((error) => {
                logger.error(`Lobby ${this.id}: Failed to update Bo3 concession match stats`, {
                    error: { message: error.message, stack: error.stack },
                    lobbyId: this.id,
                });
            });
        }

        // Cancel the auto-transition timer — the set is over, no next game should start
        this.clearBo3TransitionTimer();

        // Add message to game chat if game exists
        if (this.game) {
            this.game.gameChat.addMessage('{0} concedes the best-of-three set', this.game.getPlayerById(userId));
            this.sendGameState(this.game);
        } else {
            this.gameChat.addMessage(`${user.username} has conceded the set.`);
        }

        logger.info(`Lobby: user ${user.username} conceded the Bo3 set`, { lobbyId: this.id, userName: user.username, userId: user.id });

        this.sendLobbyState();
    }

    /**
     * Records the result of the current game into win history.
     * Reads winner from game.winnerNames (server-authoritative).
     * @param gamesToWinMode The game mode to record the result for
     */
    private recordGameResult(gamesToWinMode: GamesToWinMode): void {
        Contract.assertNotNullLike(this.game, 'Cannot record game result when no game exists');
        Contract.assertTrue(this.winHistory.gamesToWinMode === gamesToWinMode, `recordGameResult called with ${gamesToWinMode} but winHistory is ${this.winHistory.gamesToWinMode}`);

        const winnerNames = this.game.winnerNames;
        let winnerId: string | 'draw' | null = null;

        if (winnerNames.length > 1) {
            // Draw - both players' names are in winnerNames
            winnerId = 'draw';
        } else if (winnerNames.length === 1) {
            // Single winner - find the player ID by name
            const winnerName = winnerNames[0];
            const winner = this.game.getPlayers().find((p) => p.name === winnerName);
            Contract.assertNotNullLike(winner, `Could not find player with name ${winnerName}`);
            winnerId = winner.id;
        }

        switch (gamesToWinMode) {
            case GamesToWinMode.BestOfOne: {
                Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfOne);
                if (winnerId) {
                    this.winHistory.lastWinnerId = winnerId;
                    logger.info(`Lobby: Bo1 game ${winnerId === 'draw' ? 'ended in a draw' : `won by ${winnerId}`}`, { lobbyId: this.id });
                } else {
                    logger.warn('Lobby: Game finished but no winner names recorded', { lobbyId: this.id });
                }
                break;
            }
            case GamesToWinMode.BestOfThree: {
                Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);
                const bo3History = this.winHistory as IBestOfThreeHistory;
                const firstPlayerId = this.game.initialFirstPlayer?.id;
                if (firstPlayerId && bo3History.game1FirstPlayerId === undefined) {
                    bo3History.game1FirstPlayerId = firstPlayerId;
                }
                if (winnerId) {
                    this.winHistory.winnerIdsInOrder.push(winnerId);
                    logger.info(`Lobby: Bo3 game ${this.winHistory.winnerIdsInOrder.length} ${winnerId === 'draw' ? 'ended in a draw' : `won by ${winnerId}`}`, { lobbyId: this.id });
                } else {
                    Contract.fail('Game finished but no winner names recorded');
                }
                break;
            }
            default:
                Contract.fail(`Unknown games to win mode: ${gamesToWinMode}`);
        }
    }

    private changeDeck(socket: Socket, ...args) {
        // Changing decks is not allowed after game 1 in a Bo3 set
        Contract.assertFalse(
            this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree && this.winHistory.currentGameNumber >= 2,
            'Changing decks is not allowed after game 1 in a Bo3 set'
        );

        const activeUser = this.users.find((u) => u.id === socket.user.getId());

        // we check if the deck is valid.
        activeUser.importDeckValidationErrors = this.deckValidator.validateInternalDeck(args[0], this.gameFormat);

        // if the deck doesn't have any errors set it as active.
        if (Object.keys(activeUser.importDeckValidationErrors).length === 0) {
            activeUser.deck = new Deck(args[0], this.cardDataGetter);
            activeUser.deckValidationErrors = this.deckValidator.validateInternalDeck(activeUser.deck.getDecklist(),
                this.gameFormat);
            // activeUser.importDeckValidationErrors = null;
            // Track deck change for Bo1 first player selection
            if (this.winHistory.gamesToWinMode === GamesToWinMode.BestOfOne) {
                this.winHistory.deckChangedSinceLastGame = true;
            }
        }
        logger.info(`Lobby: user ${activeUser.username} changing deck`, { lobbyId: this.id, userName: activeUser.username, userId: activeUser.id });

        this.updateUserLastActivity(activeUser.id);
    }

    private getUser(id: string) {
        const user = this.users.find((u) => u.id === id);
        Contract.assertNotNullLike(user, `Unable to find user with id ${id} in lobby ${this.id}`);
        return user;
    }

    public setUserDisconnected(id: string, socketId: string): void {
        const user = this.users.find((u) => u.id === id);
        if (user) {
            if (user.socket.id !== socketId) {
                return;
            }

            user.state = 'disconnected';
            logger.info(`Lobby: setting user ${user.username} to disconnected on socket id ${socketId}`, { lobbyId: this.id, userName: user.username, userId: user.id });

            // Pending free chat requires both players connected; removeUser handles explicit leaves,
            // but Quick/Custom disconnects only mark state here until reconnect or timeout removal.
            this.cancelPendingFreeChatRequest(id);
        }

        // const spectator = this.spectators.find((u) => u.id === id);
        // if (spectator) {
        //     if (spectator.socket.id !== socketId) {
        //         return;
        //     }

        //     spectator.state = 'disconnected';
        //     logger.info(`Lobby: setting spectator ${spectator.username} to disconnected on socket id ${socketId}`, { lobbyId: this.id, userName: spectator.username, userId: spectator.id });
        // }
    }

    public hasOngoingGame(): boolean {
        return this.game != null;
    }

    /**
     * A game is "in progress" only while it's actively being played. Once the
     * game has a winner, it's finished — the lobby may still be around for the
     * end-game popup / rematch flow, but it should not be counted as an
     * in-progress game (e.g. for the public games-in-progress counter).
     */
    public isGameInProgress(): boolean {
        return !!this.game && !(this.game.winnerNames?.length > 0);
    }

    public setLobbyOwner(id: string): void {
        this.lobbyOwnerId = id;
    }

    public getGamePreview() {
        if (!this.game) {
            return null;
        }
        try {
            if (this.users.length !== 2) {
                return null;
            }
            const player1 = this.users[0];
            const player2 = this.users[1];

            return {
                id: this.id,
                isPrivate: this.isPrivate,
                player1Id: player1.id,
                player2Id: player2.id
            };
        } catch (error) {
            logger.error('Lobby: error retrieving lobby game data',
                { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
            return null;
        }
    }

    public isDisconnected(id: string, socketId: string): boolean {
        const user = this.users.find((u) => u.id === id);
        if (user) {
            return user.socket?.id === socketId && user.state === 'disconnected';
        }
        // If user is not in this lobby, they are not disconnected (they left)
        return false;
        // const spectator = this.spectators.find((u) => u.id === id);
        // return spectator?.socket?.id === socketId && spectator?.state === 'disconnected';
    }

    public isFilled(): boolean {
        return this.users.length >= 2;
    }

    public hasConnectedPlayer(): boolean {
        return this.users.some((u) => u.state === 'connected');
    }

    public removeUser(id: string): void { // TODO: re implement this!!!!
        const user = this.users.find((u) => u.id === id);
        if (user) {
            this.gameChat.addMessage(`${user.username} has left the lobby`);
        } else {
            return;
        }

        // If we're in a Bo3 set and game 1 has started, concede the set for the leaving player (before removing them)
        // Players can freely leave before game 1 starts without forfeiting the set
        if (this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree && !this.winHistory.setEndResult) {
            const bo3SetHasStarted = this.winHistory.currentGameNumber > 1 || this.game != null;
            if (bo3SetHasStarted) {
                this.clearBo3TransitionTimer();
                this.bo3LobbyReadyTimer?.stop();
                this.concedeBo3ByUserId(id);
            }
        }

        // Record matchmaking entry for quick match to prevent immediate rematches (before removing user)
        this.tryRecordExpiringMatchmakingEntry(id);

        if (this.lobbyOwnerId === id) {
            const newOwner = this.users.find((u) => u.id !== id);
            this.lobbyOwnerId = newOwner?.id;
        }
        // Free chat consent is between the current two players; invalidate when either leaves.
        // Notify the remaining player if a request was pending so their UI does not get stuck.
        this.cancelPendingFreeChatRequest(id);
        this.freeChatEnabled = false;
        this.users = this.users.filter((u) => u.id !== id);
        logger.info(`Lobby: removing user ${user.username}, id: ${user.id}. User list size = ${this.users.length}`, { lobbyId: this.id, userName: user.username, userId: user.id });

        if (this.game) {
            this.game.addMessage('{0} has left the game', this.game.getPlayerById(id));
            const otherPlayer = this.users.find((u) => u.id !== id);
            if (otherPlayer) {
                this.game.endGame(this.game.getPlayerById(otherPlayer.id), GameEndReason.PlayerLeft);
            }
            this.sendGameState(this.game);
        }

        if (!this.game) {
            this.checkIncrementUsersLeftCount();
        }

        this.sendLobbyState();
    }

    private checkIncrementUsersLeftCount() {
        this.usersLeftCount++;
        if (this.usersLeftCount > 4) {
            const minutesSinceLobbyCreation = Math.floor((new Date().getTime() - this.lobbyCreateTime.getTime()) / 1000 / 60);

            if (minutesSinceLobbyCreation >= 5) {
                logger.warn(`Lobby: cleaning lobby ${this.id} after more than 5 minutes of inactivity and 5 users left`, { lobbyId: this.id });
                this.server.removeLobby(this, 'Lobby timed out');
            }
        }
    }

    public isEmpty(): boolean {
        return this.users.length === 0;
    }

    /**
     * Records a matchmaking entry if this is a quick match, to prevent immediate rematches.
     * Uses the current time as the entry timestamp.
     */
    private tryRecordExpiringMatchmakingEntry(leavingPlayerId: string): void {
        if (this.matchmakingType !== MatchmakingType.Quick) {
            return;
        }

        const otherPlayer = this.users.find((u) => u.id !== leavingPlayerId);
        if (!otherPlayer) {
            return;
        }

        this.server.recordExpiringMatchmakingEntry(leavingPlayerId, otherPlayer.id, Date.now());
    }

    public cleanLobby(): void {
        this.clearBo3TransitionTimer();
        this.bo3LobbyReadyTimer?.stop();
        this.clearBotGameInactivityTimer();
        this.clearPostGameCleanupTimer();
        this.game = null;
        this.freeChatEnabled = false;
        this.freeChatRequestInitiatorId = null;
        this.users = [];
        // this.spectators = [];
        logger.info('Lobby: cleaning lobby', { lobbyId: this.id });
    }

    public async startTestGameAsync(filename: string) {
        const testJSONPath = path.resolve(__dirname, `../../../test/gameSetups/${filename}`);
        Contract.assertTrue(fs.existsSync(testJSONPath), `Test game setup file ${testJSONPath} doesn't exist`);

        const setupData = JSON.parse(fs.readFileSync(testJSONPath, 'utf8'));
        if (setupData.autoSingleTarget == null) {
            setupData.autoSingleTarget = false;
        }

        Contract.assertNotNullLike(this.testGameBuilder, `Attempting to start a test game from file ${filename} but local test tools were not found`);

        // TODO to address this a refactor and change router to lobby
        // eslint-disable-next-line
        const router = this;

        const game: Game = await this.testGameBuilder.setUpTestGameAsync(
            setupData,
            this.cardDataGetter,
            router,
            { id: 'dev_exe66', username: 'Order66', settings: { optionSettings: { autoSingleTarget: false }, avatar: this.users[0].avatar, cardback: this.users[0].cardback } },
            { id: 'dev_th3w4y', username: 'ThisIsTheWay', settings: { optionSettings: { autoSingleTarget: false }, avatar: this.users[1].avatar, cardback: this.users[1].cardback } },
            undefined,
            this.users[0].user,
            this.users[1].user
        );

        this.game = game;
    }


    private async startGameAsync() {
        try {
            this.gameStarting = true;
            const blockReason = this.server.getNewGameStartBlockReason('Start not allowed');
            if (blockReason) {
                // Inform users in lobby chat and abort game start.
                this.gameChat.addAlert(AlertType.Notification, blockReason.message);

                // For quick matchmaking, treat this as a matchmaking failure so clients can react.
                if (this.matchmakingType === MatchmakingType.Quick) {
                    this.matchmakingFailed(new Error(blockReason.message));
                }
                this.bo3Transitioning = false;
                this.gameStarting = false;
                return;
            }

            this.bo3LobbyReadyTimer?.stop();
            this.rematchRequest = null;
            // Both players need dismissal — neither is "leaving", so cancelPendingFreeChatRequest
            // (which only notifies the non-departing player) cannot be reused here.
            if (this.freeChatRequestInitiatorId != null) {
                for (const u of this.users) {
                    u.socket?.send('freeChatResponse', { accepted: false });
                }
                this.freeChatRequestInitiatorId = null;
            }
            this.statsUpdateStatus.clear();
            const game = new Game(this.buildGameSettings(), { router: this });
            this.game = game;
            game.started = true;

            logger.info(`Lobby: starting game id: ${game.id}`, { lobbyId: this.id });

            // Initialize playerNames for Bo3 when game 1 starts (captures players before anyone can leave)
            if (this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree && this.winHistory.currentGameNumber === 1) {
                this.winHistory.playerNames = {};
                for (const user of this.users) {
                    this.winHistory.playerNames[user.id] = user.username;
                }
            }

            // Give each user the standard disconnect handler (longer timeout than during matchmaking)
            this.users.forEach((user) => {
                this.server.registerDisconnect(user.socket, user.id);
            });

            // For each user, if they have a deck, select it in the game
            this.users.forEach((user) => {
                Contract.assertNotNullLike(user.deck, `User ${user.id} doesn't have a deck assigned at game start for lobby ${this.id}`);
                game.selectDeck(user.id, user.deck);
                game.attachLobbyUser(user.id, user.socket.user);
            });

            await game.initialiseAsync();

            // Clear transition flag now that the new game is ready to render
            this.bo3Transitioning = false;
            this.sendLobbyState(true);
            this.sendGameState(game);
        } catch (error) {
            this.bo3Transitioning = false;
            this.gameStarting = false;

            if (this.matchmakingType === MatchmakingType.Quick) {
                logger.error(
                    'Lobby: error attempting to start matchmaking lobby, cancelling and requeueing users',
                    { error: { message: error.message, stack: error.stack }, lobbyId: this.id }
                );
                this.matchmakingFailed(error);

                this.discordDispatcher?.formatAndSendGameStartErrorAsync(
                    'Game failed to start, lobby closed',
                    error,
                    this.id,
                    this.gameFormat,
                    this.matchmakingType
                ).catch((e) => {
                    logger.error('Lobby: error sending game start error to discord', { error: { message: e.message, stack: e.stack }, lobbyId: this.id });
                });
            } else {
                logger.error(
                    'Lobby: error attempting to start game',
                    { error: { message: error.message, stack: error.stack }, lobbyId: this.id }
                );
            }
        }
    }

    private matchmakingFailed(error?: Error) {
        this.server.removeLobby(this);

        for (const user of this.users) {
            // this will end up resolving to a call to GameServer.requeueUser, putting them back in the queue
            user.socket.send('matchmakingFailed', error.message);
        }
    }

    /**
     * Determines which player should get to choose who starts with initiative.
     * Returns the player ID of the loser of the previous game, or null for random selection.
     */
    private determineFirstPlayer(): string | null {
        switch (this.winHistory.gamesToWinMode) {
            case GamesToWinMode.BestOfThree: {
                Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);

                // Game 1 of Bo3: random
                if (this.winHistory.currentGameNumber <= 1) {
                    return null;
                }

                // Game 2+: find the most recent non-draw game's loser
                for (let i = this.winHistory.winnerIdsInOrder.length - 1; i >= 0; i--) {
                    const winnerId = this.winHistory.winnerIdsInOrder[i];
                    if (winnerId !== 'draw') {
                        // Return the loser (the other player)
                        const loser = this.users.find((u) => u.id !== winnerId);
                        return loser?.id ?? null;
                    }
                }

                // All prior games were draws: random
                return null;
            }
            case GamesToWinMode.BestOfOne: {
                Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfOne);
                const bo1History = this.winHistory;

                // No previous game: random
                if (!bo1History.lastWinnerId) {
                    return null;
                }

                // Deck changed since last game: random (and reset the flag)
                if (bo1History.deckChangedSinceLastGame) {
                    bo1History.deckChangedSinceLastGame = false;
                    return null;
                }

                // Rematch with no deck change: loser of previous game
                const loser = this.users.find((u) => u.id !== bo1History.lastWinnerId);
                return loser?.id ?? null;
            }
            default:
                Contract.fail(`Unknown games to win mode: ${(this.winHistory as IGameWinHistory).gamesToWinMode}`);
        }
    }

    private buildGameSettings(): GameConfiguration {
        const players: IUser[] = this.users.map((user) =>
            getUserWithDefaultsSet({
                id: user.id,
                username: user.username,
                avatar: user.avatar,
                cardback: user.cardback,
                role: user.role,
            })
        );

        return {
            id: uuid(),
            allowSpectators: false,
            owner: 'Order66',
            gameMode: GameMode.Core,
            players,
            cardDataGetter: this.cardDataGetter,
            useActionTimer: this.useActionTimers,
            preselectedFirstPlayerId: this.determineFirstPlayer(),
            pushUpdate: () => this.sendGameState(this.game),
            buildSafeTimeout: (callback: () => void, delayMs: number, errorMessage: string) =>
                this.buildSafeTimeout(callback, delayMs, errorMessage),
            userTimeoutDisconnect: (userId: string) => this.userTimeoutDisconnect(userId),
            clearClaimVictory: () => this.clearClaimVictoryState(),
        };
    }

    /**
     * Called when the action timer expires for a player. This is now informational only —
     * it does NOT disconnect the socket or end the game. Instead it sets up the "claim victory"
     * window for the opponent.
     */
    private userTimeoutDisconnect(userId: string) {
        const socket = this.users.find((u) => u.id === userId)?.socket;

        // Emit inactiveDisconnect as an informational event so the frontend can show a toast.
        // Do NOT force-disconnect the socket or call handleIntentionalDisconnect.
        if (socket) {
            socket.send('inactiveDisconnect');
        }

        logger.info(`Lobby: action timer expired for user ${userId} — entering claim victory window`, { lobbyId: this.id, userId });

        this.activateClaimVictory(userId);
    }

    /**
     * Activates the claim victory state after a player's action timer expires.
     * The opponent has 5 minutes to claim victory; if they don't, the game auto-forfeits.
     */
    private activateClaimVictory(timedOutUserId: string) {
        if (!this.game) {
            return;
        }

        this.claimVictoryAvailable = true;
        this.claimVictoryTargetPlayerId = timedOutUserId;

        const timedOutUser = this.users.find((u) => u.id === timedOutUserId);
        const timedOutPlayerName = timedOutUser?.username ?? timedOutUserId;

        const AUTO_FORFEIT_MS = 5 * 60 * 1000;
        const deadline = Date.now() + AUTO_FORFEIT_MS;

        // Store deadline on the game state so it is serialized to clients
        this.game.claimVictoryDeadline = deadline;
        this.game.claimVictoryAvailable = true;
        this.game.claimVictoryTargetPlayerName = timedOutPlayerName;
        this.game.claimVictoryTargetPlayerId = timedOutUserId;

        this.game.addAlert(AlertType.Warning, `${timedOutPlayerName}'s time has expired. Opponent may claim victory.`);

        this.sendGameState(this.game);

        // Clear any existing auto-forfeit timer
        if (this.claimVictoryAutoForfeitTimer) {
            clearTimeout(this.claimVictoryAutoForfeitTimer);
        }

        this.claimVictoryAutoForfeitTimer = this.buildSafeTimeout(() => {
            if (!this.claimVictoryAvailable || !this.game) {
                return;
            }
            const opponent = this.game.getPlayers().find((p) => p.id !== timedOutUserId);
            if (opponent) {
                this.game.addAlert(AlertType.Danger, `${timedOutPlayerName} has been removed due to timer auto-forfeit.`);

                this.clearClaimVictoryState();
                this.game.endGame(opponent, GameEndReason.TimerAutoForfeit);
            }
        }, AUTO_FORFEIT_MS, 'Lobby: error in claim victory auto-forfeit timer');
    }

    /**
     * Clears all claim victory state and cancels the auto-forfeit timer.
     * Called when the active player passes their turn (cancelling the claim window)
     * or when the game ends via claim.
     */
    private clearClaimVictoryState() {
        this.claimVictoryAvailable = false;
        this.claimVictoryTargetPlayerId = null;

        if (this.claimVictoryAutoForfeitTimer) {
            clearTimeout(this.claimVictoryAutoForfeitTimer);
            this.claimVictoryAutoForfeitTimer = null;
        }

        if (this.game) {
            this.game.claimVictoryAvailable = false;
            this.game.claimVictoryTargetPlayerName = null;
            this.game.claimVictoryTargetPlayerId = null;
            this.game.claimVictoryDeadline = null;
        }
    }

    /**
     * Handles a "claimVictory" game message from the opponent of the timed-out player.
     * Ends the game with the claiming player as winner.
     */
    private handleClaimVictory(socket: Socket) {
        if (!this.claimVictoryAvailable || !this.game) {
            logger.warn('Lobby: claimVictory called but no claim is available', { lobbyId: this.id, userId: socket.user.getId() });
            return;
        }

        const claimingUserId = socket.user.getId();

        // Verify the claiming player is NOT the one whose timer expired
        if (claimingUserId === this.claimVictoryTargetPlayerId) {
            logger.warn('Lobby: claimVictory called by the timed-out player', { lobbyId: this.id, userId: claimingUserId });
            return;
        }

        const claimingPlayer = this.game.getPlayers().find((p) => p.id === claimingUserId);
        if (!claimingPlayer) {
            logger.warn('Lobby: claimVictory caller not found in game players', { lobbyId: this.id, userId: claimingUserId });
            return;
        }

        this.game.addAlert(AlertType.Danger, `${claimingPlayer.name} has claimed victory due to opponent's expired timer.`);

        this.clearClaimVictoryState();
        this.game.endGame(claimingPlayer, GameEndReason.ClaimVictory);
    }

    private async onLobbyMessage(socket: Socket, command: string, ...args): Promise<void> {
        try {
            if (DISALLOWED_LOBBY_COMMANDS.has(command)) {
                logger.warn('Lobby: rejected disallowed lobby command', { lobbyId: this.id, userId: socket.user.getId(), command });
                return;
            }

            if (!this[command] || typeof this[command] !== 'function') {
                throw new Error(`Incorrect command or command format expected function but got: ${command}`);
            }

            this.updateUserLastActivity(socket.user.getId());
            await this[command](socket, ...args);
            this.sendLobbyState();
        } catch (error) {
            logger.error('Lobby: error processing lobby message', { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
        }
    }

    private async onGameMessage(socket: Socket, command: string, ...args): Promise<void> {
        try {
            this.gameMessageErrorCount = 0;

            if (!this.game) {
                return Promise.resolve();
            }

            // Once the game has a winner, reject any game commands. Players can
            // still close the end-game popup and look at the board, but they must
            // not be able to keep playing — and chat is frozen along with the
            // rest of the game so both players see the same closed state.
            if (this.game.winnerNames?.length > 0) {
                return Promise.resolve();
            }

            this.updateUserLastActivity(socket.user.getId());

            // if (command === 'leavegame') {
            //     return this.onLeaveGame(socket);
            // }

            if (command === 'claimVictory') {
                return this.handleClaimVictory(socket);
            }

            if (command === 'chat') {
                const msg = args[0];
                if (typeof msg !== 'string' || msg.length > MAX_CHAT_MESSAGE_LENGTH) {
                    return;
                }
            }

            if (!this.game[command] || typeof this.game[command] !== 'function') {
                return;
            }

            await this.game[command](socket.user.getId(), ...args);

            this.game.continue();

            this.sendGameState(this.game);
        } catch (error) {
            logger.error('Game: error processing game message', { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
            return Promise.resolve();
        }
    }

    private buildSafeTimeout(callback: () => void, delayMs: number, errorMessage: string): NodeJS.Timeout {
        const timeout = setTimeout(() => {
            try {
                callback();
            } catch (error) {
                logger.error(errorMessage, { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
            }
        }, delayMs);
        return timeout;
    }

    // TODO: Review this to make sure we're getting the info we need for debugging
    public handleError(game: Game, error: Error, severity = GameErrorSeverity.Normal) {
        logger.error('Lobby: handleError', { error: { message: error.message, stack: error.stack }, lobbyId: this.id });

        let maxErrorCountExceeded = false;

        this.gameMessageErrorCount++;
        if (this.gameMessageErrorCount > Lobby.MaxGameMessageErrors) {
            logger.error('Lobby: too many errors for request, halting', { lobbyId: this.id });
            severity = GameErrorSeverity.SevereHaltGame;
            maxErrorCountExceeded = true;
        }

        if (game && (severity === GameErrorSeverity.SevereGameMessageOnly || severity === GameErrorSeverity.SevereHaltGame)) {
            const discordMessage = maxErrorCountExceeded
                ? `Maximum error count ${Lobby.MaxGameMessageErrors} exceeded, game halted to prevent server crash`
                : 'Severe game error reported, game is in an unrecoverable state';

            const [player1Id, player2Id] = game.getPlayers().map((p) => p.id);

            const gameState = this.game.captureGameState(player1Id);

            this.discordDispatcher.formatAndSendServerErrorAsync(
                discordMessage,
                error,
                gameState,
                this.game.getLogMessages(),
                this.id,
                player1Id,
                player2Id,
                this.gameFormat,
                this.matchmakingType,
                // this.game.gameStepsSinceLastUndo
            )
                .catch((e) => logger.error('Server error could not be sent to Discord: Unhandled error', { error: { message: e.message, stack: e.stack }, lobbyId: this.id }));

            game.addMessage(
                `A server error has occurred, apologies. Your game may now be in an inconsistent state, or you may be able to continue. The error has been reported to the dev team. If this happens again, please take a screenshot and reach out in the Discord Server (game id ${this.id})`,
            );

            // send game state so that the message can be seen
            this.sendGameState(this.game);

            if (severity === GameErrorSeverity.SevereHaltGame) {
                // this is ugly since we're probably within an exception handler currently, but if we get here it's already crisis
                throw error;
            }
        }
    }

    public handleSerializationFailure(game: Game, error: Error): never {
        logger.error('Lobby: handleSerializationFailure', { error: { message: error.message, stack: error.stack }, lobbyId: this.id });

        const [player1Id, player2Id] = game.getPlayers().map((p) => p.id);

        const gameState = this.game.captureGameState(player1Id);

        this.discordDispatcher.formatAndSendServerErrorAsync(
            'Error during game state serialization, game is an unrecoverable state',
            error,
            gameState,
            this.game.getLogMessages(),
            this.id,
            player1Id,
            player2Id,
            this.gameFormat,
            this.matchmakingType,
            // this.game.gameStepsSinceLastUndo we still don't have Undo in place
        )
            .catch((e) => logger.error('Server error could not be sent to Discord: Unhandled error', { error: { message: e.message, stack: e.stack }, lobbyId: this.id }));

        // send a failure game state to the players
        this.sendGameState(this.game);

        throw error;
    }

    /**
     * Public method to send a statsSubmitNotification message to a player.
     */
    public sendStatsMessageToUser(userId: string, messageParameters: IStatsMessageFormat) {
        // if the user doesn't exist in the lobby skip
        if (this.hasPlayer(userId)) {
            // we try/catch in the offchance the user disconnects after the if statement
            try {
                // cache update message in case we undo the game-end and end again
                if (this.statsUpdateStatus.has(userId)) {
                    this.statsUpdateStatus.get(userId).set(messageParameters.source, messageParameters);
                } else {
                    this.statsUpdateStatus.set(userId, new Map([[messageParameters.source, messageParameters]]));
                }

                this.getUser(userId).socket.send('statsSubmitNotification', messageParameters);
            } catch (error) {
                logger.error('(sendStatsMessageToUser): Error sending statsSubmitNotification', { error: { message: error.message, stack: error.stack }, lobbyId: this.id, userId });
                return;
            }
        }
    }


    /**
     * Updates a player's deck stats in the deckStats collection.
     * Only tracks stats for Quick and Ranked matches.
     */
    private async updateLorcanaPlayerStatsAsync(updatingPlayer: Player, opponentPlayer: Player, score: ScoreType, turnNumber: number, matchResult?: GameResult, wasOtpOverride?: boolean): Promise<IStatsMessageFormat> {
        try {
            // Skip stats for Custom/Private games
            if (this.matchmakingType !== MatchmakingType.Quick && this.matchmakingType !== MatchmakingType.Ranked && this.matchmakingType !== MatchmakingType.Bot) {
                return { type: StatsSaveStatus.Warning, source: StatsSource.IllumineersArena, message: 'stats only tracked for Quick, Ranked, and Bot matches' };
            }

            if (!updatingPlayer.lobbyUser.isAuthenticatedUser()) {
                return { type: StatsSaveStatus.Warning, source: StatsSource.IllumineersArena, message: 'deck stats can only be saved for logged-in users' };
            }

            const mongoService = await getMongoDbServiceAsync();
            if (!mongoService) {
                return { type: StatsSaveStatus.Error, source: StatsSource.IllumineersArena, message: 'database unavailable' };
            }

            const deckId = this.getPlayerDeckId(updatingPlayer);
            if (!deckId) {
                return { type: StatsSaveStatus.Warning, source: StatsSource.IllumineersArena, message: 'deck ID not available' };
            }

            const userId = updatingPlayer.lobbyUser.getId();

            // Skip stats for built-in decks — users should save as their own to track stats
            const updatingDeckEntity = await mongoService.getDeckAsync(userId, deckId);
            if (updatingDeckEntity?.deck?.isBuiltInDeck) {
                return { type: StatsSaveStatus.Warning, source: StatsSource.IllumineersArena, message: 'stats not tracked for built-in decks' };
            }
            const opponentDeckId = this.getPlayerDeckId(opponentPlayer);
            const result: GameResult = score === ScoreType.Win ? 'win' : score === ScoreType.Lose ? 'loss' : 'draw';
            const wasOtpGame = wasOtpOverride !== undefined ? wasOtpOverride : this.game.initialFirstPlayer?.id === updatingPlayer.id;
            const bo3ForMatchOtp = this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree ? (this.winHistory as IBestOfThreeHistory) : undefined;
            const wasOtpMatch =
                bo3ForMatchOtp?.game1FirstPlayerId !== undefined
                    ? bo3ForMatchOtp.game1FirstPlayerId === updatingPlayer.id
                    : wasOtpGame;
            const format = this.gameFormat;
            const mode = this.gamesToWinMode;
            const setId = getRuntimeSettings().currentSetId ?? '';
            const matchmakingType = this.matchmakingType;
            const gameId = this.game.id;
            const playedAt = new Date().toISOString();

            // Get opponent ink colors from their deck entity in the DB
            let opponentColors = 'unknown';
            if (opponentDeckId && opponentPlayer.lobbyUser) {
                const opponentDeck = await mongoService.getDeckAsync(opponentPlayer.lobbyUser.getId(), opponentDeckId);
                if (opponentDeck?.deck?.ink_colors) {
                    opponentColors = [...opponentDeck.deck.ink_colors].sort().join('/');
                }
            }
            // Fallback for bot decks (not stored in DB)
            if (opponentColors === 'unknown' && opponentDeckId) {
                const botColors = BOT_DECK_COLORS[opponentDeckId];
                if (botColors) {
                    opponentColors = [...botColors].sort().join('/');
                }
            }

            // Load or create stats document
            const deckStats: IDeckStatsEntity = (await mongoService.getDeckStatsAsync(deckId)) ??
              createEmptyDeckStats(deckId, userId, playedAt);

            // 1. Update overall
            updateStatBlock(deckStats.overall, result, wasOtpGame);

            // 2. Find or create the matching breakdown
            const breakdown = findOrCreateBreakdown(deckStats, {
                matchmakingType,
                format,
                mode,
                setId,
            });

            // 3. Update breakdown stats
            updateStatBlock(breakdown.stats, result, wasOtpGame);

            // 4. Update color matchup within the breakdown
            const matchup = findOrCreateMatchup(breakdown.matchups, opponentColors);
            updateStatBlock(matchup, result, wasOtpGame);

            // 5. Update win streaks (per breakdown)
            updateWinStreak(breakdown, result);

            // 5b. Update match-level stats (only when a match result is provided)
            if (matchResult !== undefined) {
                // Update overall match stat block
                if (!deckStats.overallMatch) {
                    deckStats.overallMatch = createEmptyStatBlock();
                }
                updateStatBlock(deckStats.overallMatch, matchResult, wasOtpMatch);

                // Update breakdown match stat block
                if (!breakdown.matchStats) {
                    breakdown.matchStats = createEmptyStatBlock();
                }
                updateStatBlock(breakdown.matchStats, matchResult, wasOtpMatch);

                // Update breakdown match matchups
                if (!breakdown.matchMatchups) {
                    breakdown.matchMatchups = [];
                }
                const matchMatchup = findOrCreateMatchup(breakdown.matchMatchups, opponentColors);
                updateStatBlock(matchMatchup, matchResult, wasOtpMatch);

                // Update match win streaks
                if (breakdown.currentMatchWinStreak === undefined) {
                    breakdown.currentMatchWinStreak = 0;
                }
                if (breakdown.longestMatchWinStreak === undefined) {
                    breakdown.longestMatchWinStreak = 0;
                }
                if (matchResult === 'win') {
                    breakdown.currentMatchWinStreak++;
                    if (breakdown.currentMatchWinStreak > breakdown.longestMatchWinStreak) {
                        breakdown.longestMatchWinStreak = breakdown.currentMatchWinStreak;
                    }
                } else {
                    breakdown.currentMatchWinStreak = 0;
                }
            }

            // 6. Update by-turn game-level records
            updateByTurnRecord(deckStats.overallByTurn, turnNumber, result, wasOtpGame);
            updateByTurnRecord(breakdown.byTurn, turnNumber, result, wasOtpGame);

            // 6b. Update by-turn match-level records (only when a match result is provided)
            if (matchResult !== undefined) {
                updateByTurnRecord(deckStats.overallMatchByTurn, turnNumber, matchResult, wasOtpMatch);
                updateByTurnRecord(breakdown.byTurnMatch, turnNumber, matchResult, wasOtpMatch);
            }

            // 7. Update recent results: newest first, max 10 per (setId × matchmakingType × mode × format)
            deckStats.recentResults.unshift({
                gameId,
                result,
                opponentColors,
                matchmakingType,
                format,
                mode,
                setId,
                otp: wasOtpGame,
                playedAt,
                turnNumber,
            });
            deckStats.recentResults = pruneRecentResults(deckStats.recentResults);

            // 8. Persist
            deckStats.updatedAt = playedAt;
            await mongoService.upsertDeckStatsAsync(deckStats);

            logger.info(`Lobby ${this.id}: Updated deck stats for deck ${deckId}`, { lobbyId: this.id, userId, deckId, result });
            return { type: StatsSaveStatus.Success, source: StatsSource.IllumineersArena, message: 'deck stats successfully updated' };
        } catch (error) {
            logger.error(`Lobby ${this.id}: Error updating deck stats:`, { error: { message: error.message, stack: error.stack }, lobbyId: this.id, userId: updatingPlayer.lobbyUser?.getId() });
            return { type: StatsSaveStatus.Error, source: StatsSource.IllumineersArena, message: 'an error occurred while updating stats' };
        }
    }

    /**
     * Updates deck statistics when a game ends
     * @param game The game that has ended
     * @param sequenceNumber - For Bo3 games, indicates which game in the set (1, 2, or 3). Omitted for Bo1.
     */
    private async endGameUpdateStatsAsync(game: Game, sequenceNumber?: number): Promise<void> {
        logger.info(`Lobby ${this.id}: Updating deck stats for game ${game.id}`, { lobbyId: this.id });
        let player1IllumineersArenaStatus: IStatsMessageFormat = { type: StatsSaveStatus.Error, source: StatsSource.IllumineersArena, message: 'an error occurred while updating stats' };
        let player2IllumineersArenaStatus: IStatsMessageFormat = { type: StatsSaveStatus.Error, source: StatsSource.IllumineersArena, message: 'an error occurred while updating stats' };

        // Get the players from the game
        const players = game.getPlayers();
        if (players.length !== 2) {
            for (const player of players) {
                this.sendStatsMessageToUser(player.id, player1IllumineersArenaStatus);
            }
            throw Error(`Lobby ${this.id}: Cannot update stats for game with ${players.length} players`);
        }
        const [player1, player2] = players;

        // Validate that lobby users are attached to players
        Contract.assertNotNullLike(player1.lobbyUser, `Lobby ${this.id}: player1 ${player1.id} has no lobbyUser attached at stats send time`);
        Contract.assertNotNullLike(player2.lobbyUser, `Lobby ${this.id}: player2 ${player2.id} has no lobbyUser attached at stats send time`);
        Contract.assertNotNullLike(player1.lobbyDeck, `Lobby ${this.id}: player1 ${player1.id} has no deck assigned at stats send time`);
        Contract.assertNotNullLike(player2.lobbyDeck, `Lobby ${this.id}: player2 ${player2.id} has no deck assigned at stats send time`);

        try {
            // Determine the winner and loser
            let winner, loser;
            if (game.winnerNames.includes(player1.name)) {
                winner = player1;
                loser = player2;
            } else if (game.winnerNames.includes(player2.name)) {
                winner = player2;
                loser = player1;
            }

            // If we have a draw (or couldn't determine winner/loser), set as draw
            const isDraw = !winner || !loser || game.winnerNames.length > 1;

            // set winner/loser state
            const player1Score = isDraw ? ScoreType.Draw : winner === player1 ? ScoreType.Win : ScoreType.Lose;
            const player2Score = isDraw ? ScoreType.Draw : winner === player1 ? ScoreType.Lose : ScoreType.Win;

            // Only update stats if the game has a winner and made it into the second round at least
            if (game.winnerNames.length === 0 || !game.finishedAt) {
                throw new Error(`Lobby ${this.id}: Cannot update stats for game with: ${game.winnerNames.length === 0
                    ? `winnerNames length being ${game.winnerNames.length}` : ''}
                    ${!game.finishedAt ? 'game finishedAt missing' : ''} `);
            }

            // Determine match results and apply stats.
            // For Bo3: defer per-game stats until the match is definitively over to prevent incomplete
            // matches (server crashes) from polluting the deck stats.
            let player1MatchResult: GameResult | undefined;
            let player2MatchResult: GameResult | undefined;

            if (this.gamesToWinMode === GamesToWinMode.BestOfThree && !this.isBo3SetComplete()) {
                // Non-final Bo3 game — buffer the result; do NOT write stats yet.
                // If the server crashes before the match completes, these are intentionally discarded.
                const p1WasOtp = this.game.initialFirstPlayer?.id === player1.id;
                this.bo3PendingGameStats.push({ p1Score: player1Score, p2Score: player2Score, p1WasOtp });
                player1IllumineersArenaStatus = { type: StatsSaveStatus.Warning, source: StatsSource.IllumineersArena, message: 'Bo3 per-game stats deferred until match completes' };
                player2IllumineersArenaStatus = { type: StatsSaveStatus.Warning, source: StatsSource.IllumineersArena, message: 'Bo3 per-game stats deferred until match completes' };
            } else {
                if (this.gamesToWinMode === GamesToWinMode.BestOfOne) {
                    // In Bo1 the match is always identical to the game result
                    player1MatchResult = player1Score === ScoreType.Win ? 'win' : player1Score === ScoreType.Lose ? 'loss' : 'draw';
                    player2MatchResult = player2Score === ScoreType.Win ? 'win' : player2Score === ScoreType.Lose ? 'loss' : 'draw';
                } else if (this.gamesToWinMode === GamesToWinMode.BestOfThree && this.isBo3SetComplete()) {
                    // Bo3 set just finished — flush all buffered per-game stats from prior games first
                    const winsPerPlayer = this.countWinsPerPlayer((this.winHistory as IBestOfThreeHistory).winnerIdsInOrder);
                    const p1Wins = winsPerPlayer[player1.id] ?? 0;
                    const p2Wins = winsPerPlayer[player2.id] ?? 0;
                    player1MatchResult = p1Wins >= 2 ? 'win' : 'loss';
                    player2MatchResult = p2Wins >= 2 ? 'win' : 'loss';

                    // Flush all buffered per-game stats (without match result — those come with the final game below)
                    for (const pending of this.bo3PendingGameStats) {
                        await this.updateLorcanaPlayerStatsAsync(player1, player2, pending.p1Score, game.roundNumber, undefined, pending.p1WasOtp);
                        await this.updateLorcanaPlayerStatsAsync(player2, player1, pending.p2Score, game.roundNumber, undefined, !pending.p1WasOtp);
                    }
                }

                // Record stats for this game (+ match result if match just ended)
                player1IllumineersArenaStatus = await this.updateLorcanaPlayerStatsAsync(player1, player2, player1Score, game.roundNumber, player1MatchResult);
                player2IllumineersArenaStatus = await this.updateLorcanaPlayerStatsAsync(player2, player1, player2Score, game.roundNumber, player2MatchResult);
            }

            logger.info(`Lobby ${this.id}: Successfully updated deck stats for game ${game.id}`);
        } finally {
            this.sendStatsMessageToUser(player1.id, player1IllumineersArenaStatus);
            this.sendStatsMessageToUser(player2.id, player2IllumineersArenaStatus);
        }
    }

    /**
     * Persists the current Bo3 setEndResult to all game records for this match.
     * Used when the match ends between games and no new game record is being saved.
     */
    private async persistBo3MatchEndResultAsync(): Promise<void> {
        Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);
        const bo3History = this.winHistory as IBestOfThreeHistory;
        if (!bo3History.setEndResult) {
            logger.warn(`Lobby ${this.id}: persistBo3MatchEndResultAsync called but no setEndResult`, { lobbyId: this.id });
            return;
        }
        const mongoService = await getMongoDbServiceAsync();
        if (!mongoService) {
            logger.warn(`Lobby ${this.id}: MongoDB unavailable, skipping Bo3 match end result persist`, { lobbyId: this.id });
            return;
        }
        const endResult: IBo3SetEndResultEntity = {
            endedReason: bo3History.setEndResult.endedReason,
            ...('concedingPlayerId' in bo3History.setEndResult ? { concedingPlayerId: (bo3History.setEndResult as any).concedingPlayerId } : {}),
            ...('timeoutPlayerId' in bo3History.setEndResult ? { timeoutPlayerId: (bo3History.setEndResult as any).timeoutPlayerId } : {}),
        };
        await mongoService.updateBo3MatchEndResultAsync(this._currentMatchId, endResult);
        logger.info(`Lobby ${this.id}: Persisted Bo3 match end result`, { lobbyId: this.id, endedReason: endResult.endedReason });
    }

    /**
     * Updates match-level deck stats when a Bo3 set ends between games via concession or timeout.
     * The forfeiting player loses the match; the other player wins.
     * Game-level stats were already recorded when each individual game ended.
     */
    private async updateBo3ConcessionMatchStatsAsync(forfeitingUserId: string): Promise<void> {
        Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);
        if (!this.game) {
            logger.warn(`Lobby ${this.id}: updateBo3ConcessionMatchStatsAsync: no game reference available`, { lobbyId: this.id });
            return;
        }
        const players = this.game.getPlayers();
        if (players.length !== 2) {
            return;
        }
        const [player1, player2] = players;
        if (!player1.lobbyUser || !player2.lobbyUser || !player1.lobbyDeck || !player2.lobbyDeck) {
            return;
        }

        const p1Forfeits = player1.id === forfeitingUserId;
        const player1MatchResult: GameResult = p1Forfeits ? 'loss' : 'win';
        const player2MatchResult: GameResult = p1Forfeits ? 'win' : 'loss';

        const bo3History = this.winHistory as IBestOfThreeHistory;
        const wasOtpMatch = (playerId: string) =>
            (bo3History.game1FirstPlayerId !== undefined
                ? bo3History.game1FirstPlayerId === playerId
                : false);

        const mongoService = await getMongoDbServiceAsync();
        if (!mongoService) {
            logger.warn(`Lobby ${this.id}: MongoDB unavailable, skipping Bo3 concession match stats update`, { lobbyId: this.id });
            return;
        }

        const format = this.gameFormat;
        const mode = this.gamesToWinMode;
        const setId = getRuntimeSettings().currentSetId ?? '';
        const matchmakingType = this.matchmakingType;
        const playedAt = new Date().toISOString();

        // Skip stats for Custom/Private games
        if (matchmakingType !== MatchmakingType.Quick && matchmakingType !== MatchmakingType.Ranked && matchmakingType !== MatchmakingType.Bot) {
            return;
        }

        for (const [updatingPlayer, opponentPlayer, matchResult] of [
            [player1, player2, player1MatchResult],
            [player2, player1, player2MatchResult],
        ] as [Player, Player, GameResult][]) {
            try {
                if (!updatingPlayer.lobbyUser.isAuthenticatedUser()) {
                    continue;
                }
                const deckId = this.getPlayerDeckId(updatingPlayer);
                if (!deckId) {
                    continue;
                }
                const userId = updatingPlayer.lobbyUser.getId();
                const updatingDeckEntity = await mongoService.getDeckAsync(userId, deckId);
                if (updatingDeckEntity?.deck?.isBuiltInDeck) {
                    continue;
                }

                const opponentDeckId = this.getPlayerDeckId(opponentPlayer);
                let opponentColors = 'unknown';
                if (opponentDeckId && opponentPlayer.lobbyUser) {
                    const opponentDeck = await mongoService.getDeckAsync(opponentPlayer.lobbyUser.getId(), opponentDeckId);
                    if (opponentDeck?.deck?.ink_colors) {
                        opponentColors = [...opponentDeck.deck.ink_colors].sort().join('/');
                    }
                }
                if (opponentColors === 'unknown' && opponentDeckId) {
                    const botColors = BOT_DECK_COLORS[opponentDeckId];
                    if (botColors) {
                        opponentColors = [...botColors].sort().join('/');
                    }
                }

                const deckStats: IDeckStatsEntity = (await mongoService.getDeckStatsAsync(deckId)) ??
                  createEmptyDeckStats(deckId, userId, playedAt);

                const breakdown = findOrCreateBreakdown(deckStats, { matchmakingType, format, mode, setId });
                const otpMatch = wasOtpMatch(updatingPlayer.id);

                // Flush all buffered per-game stats into the same deckStats document before writing match stats
                const isP1 = updatingPlayer === player1;
                for (const pending of this.bo3PendingGameStats) {
                    const gameScore = isP1 ? pending.p1Score : pending.p2Score;
                    const gameResult: GameResult = gameScore === ScoreType.Win ? 'win' : gameScore === ScoreType.Lose ? 'loss' : 'draw';
                    const wasOtpThisGame = isP1 ? pending.p1WasOtp : !pending.p1WasOtp;

                    updateStatBlock(deckStats.overall, gameResult, wasOtpThisGame);
                    updateStatBlock(breakdown.stats, gameResult, wasOtpThisGame);
                    const matchup = findOrCreateMatchup(breakdown.matchups, opponentColors);
                    updateStatBlock(matchup, gameResult, wasOtpThisGame);
                    updateWinStreak(breakdown, gameResult);
                }

                if (!deckStats.overallMatch) {
                    deckStats.overallMatch = createEmptyStatBlock();
                }
                updateStatBlock(deckStats.overallMatch, matchResult, otpMatch);

                if (!breakdown.matchStats) {
                    breakdown.matchStats = createEmptyStatBlock();
                }
                updateStatBlock(breakdown.matchStats, matchResult, otpMatch);

                if (!breakdown.matchMatchups) {
                    breakdown.matchMatchups = [];
                }
                const matchMatchup = findOrCreateMatchup(breakdown.matchMatchups, opponentColors);
                updateStatBlock(matchMatchup, matchResult, otpMatch);

                if (breakdown.currentMatchWinStreak === undefined) {
                    breakdown.currentMatchWinStreak = 0;
                }
                if (breakdown.longestMatchWinStreak === undefined) {
                    breakdown.longestMatchWinStreak = 0;
                }
                if (matchResult === 'win') {
                    breakdown.currentMatchWinStreak++;
                    if (breakdown.currentMatchWinStreak > breakdown.longestMatchWinStreak) {
                        breakdown.longestMatchWinStreak = breakdown.currentMatchWinStreak;
                    }
                } else {
                    breakdown.currentMatchWinStreak = 0;
                }

                deckStats.updatedAt = playedAt;
                await mongoService.upsertDeckStatsAsync(deckStats);
                logger.info(`Lobby ${this.id}: Updated match stats for deck ${deckId} (Bo3 concession/timeout)`, { lobbyId: this.id, userId, deckId, matchResult });
            } catch (error) {
                logger.error(`Lobby ${this.id}: Error updating Bo3 concession match stats for player ${updatingPlayer.id}:`, {
                    error: { message: error.message, stack: error.stack },
                    lobbyId: this.id,
                });
            }
        }
    }

    /**
     * Updates stats for the current game, handling both fresh updates and repeated end-game scenarios.
     * @param sequenceNumber - For Bo3 games, indicates which game in the set (1, 2, or 3). Omitted for Bo1.
     */
    private updateEndGameStatsIfNeeded(sequenceNumber?: number): void {
        if (this.game.statsUpdated) {
            this.sendRepeatedEndGameUpdateStatsMessages();
        } else {
            this.game.statsUpdated = true;
            this.endGameUpdateStatsAsync(this.game, sequenceNumber).catch((error) => {
                logger.error(`Lobby ${this.id}: Failed to update deck stats:`, { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
            });
        }
    }

    /**
     * If the game has already ended and stats were updated (i.e. there was an undo and we're ending again),
     * send a clear stats message to the user
     */
    private sendRepeatedEndGameUpdateStatsMessages(): void {
        const cachedMessages: { userId: string; content: IStatsMessageFormat }[] = [];

        for (const [userId, messageTypes] of this.statsUpdateStatus) {
            for (const messageType of messageTypes.values()) {
                cachedMessages.push({ userId, content: messageType });
            }
        }

        for (const message of cachedMessages) {
            // if the last message was not a success, just repeat the same message
            if (message.content.type !== StatsSaveStatus.Success) {
                this.sendStatsMessageToUser(message.userId, message.content);
                continue;
            }

            this.sendStatsMessageToUser(message.userId,
                {
                    type: StatsSaveStatus.Warning,
                    source: message.content.source,
                    message: 'stats already updated for this game'
                }
            );
        }
    }

    private async persistGameRecordAsync(sequenceNumber?: number): Promise<void> {
        if (!this.game) {
            return;
        }

        const game = this.game;
        if (this.persistedGameIds.has(game.id)) {
            return;
        }

        const mongoService = await getMongoDbServiceAsync();
        if (!mongoService) {
            logger.info(`Lobby ${this.id}: MongoDB service unavailable, skipping game record save`, { lobbyId: this.id });
            return;
        }

        const players = game.getPlayers();
        if (players.length !== 2) {
            logger.error(`Lobby ${this.id}: Cannot persist game record without exactly 2 players`, { lobbyId: this.id, playerCount: players.length });
            return;
        }

        const winnerId = this.getLastGameWinnerId();
        if (!winnerId) {
            logger.warn(`Lobby ${this.id}: Skipping game record save because winner is not set`, { lobbyId: this.id, gameId: game.id });
            return;
        }

        const player1DeckId = this.getPlayerDeckId(players[0]);
        const player2DeckId = this.getPlayerDeckId(players[1]);
        if (!player1DeckId || !player2DeckId) {
            logger.warn(`Lobby ${this.id}: Skipping game record save due to missing deck id`, {
                lobbyId: this.id,
                player1DeckId,
                player2DeckId
            });
            return;
        }

        const startedAt = game.startedAt ? game.startedAt.toISOString() : new Date().toISOString();
        const endedAt = game.finishedAt ? game.finishedAt.toISOString() : new Date().toISOString();
        const durationMs = game.startedAt && game.finishedAt ? game.finishedAt.getTime() - game.startedAt.getTime() : undefined;
        const resolvedSequenceNumber = sequenceNumber ??
          (this.gamesToWinMode === GamesToWinMode.BestOfThree ? (this.winHistory as IBestOfThreeHistory).currentGameNumber : 1);

        const winHistorySnapshot: IGameWinHistory = JSON.parse(JSON.stringify(this.winHistory));
        const endedReason = game.gameEndReason != null
            ? (GameEndReason as any)[game.gameEndReason] ?? String(game.gameEndReason)
            : undefined;

        const bo3SetEndResult = this.gamesToWinMode === GamesToWinMode.BestOfThree
            ? this.getBo3SetEndResultSnapshot()
            : undefined;

        const buildPlayerSnapshot = (player: Player): IPlayerSnapshot => {
            const user = player.lobbyUser;
            if (user?.isAuthenticatedUser()) {
                const prefs = user.getPreferences();
                return {
                    userId: user.getId(),
                    username: user.getUsername(),
                    role: user.getRole(),
                    avatar: prefs.avatar,
                    cardback: prefs.cardback,
                };
            }
            // Fallback for unauthenticated/test users
            return {
                userId: player.id,
                username: player.name,
                role: 'Common' as Role,
            };
        };

        const player1Snapshot = buildPlayerSnapshot(players[0]);
        const player2Snapshot = buildPlayerSnapshot(players[1]);

        const getDeckColors = async (player: Player, deckId: string): Promise<string[] | undefined> => {
            // Prefer the auth user ID (same field getDeckAsync queries against in the decks collection).
            // Fall back to player.id for bots / unauthenticated players — those decks are not in the DB
            // anyway, so the BOT_DECK_COLORS fallback below handles them.
            const userId = player.lobbyUser?.getId() ?? player.id;
            try {
                const deck = await mongoService.getDeckAsync(userId, deckId);
                if (deck?.deck?.ink_colors) {
                    return deck.deck.ink_colors;
                }
            } catch {
                // DB lookup failed, continue to fallback
            }
            // Fallback for bot decks (not stored in DB)
            return BOT_DECK_COLORS[deckId];
        };

        const player1DeckColors = await getDeckColors(players[0], player1DeckId);
        const player2DeckColors = await getDeckColors(players[1], player2DeckId);

        const record: IGameRecordEntity = {
            gameId: game.id,
            matchId: this._currentMatchId,
            sequenceNumber: resolvedSequenceNumber,
            gameFormat: this.gameFormat,
            gamesToWinMode: this.gamesToWinMode,
            matchmakingType: this.matchmakingType,
            player1Id: players[0].id,
            player2Id: players[1].id,
            player1DeckId,
            player2DeckId,
            ...(player1DeckColors ? { player1DeckColors } : {}),
            ...(player2DeckColors ? { player2DeckColors } : {}),
            firstPlayerId: game.initialFirstPlayer?.id,
            winnerId,
            gameWinHistory: winHistorySnapshot,
            ...(bo3SetEndResult ? { bo3SetEndResult } : {}),
            startedAt,
            endedAt,
            durationMs,
            turnNumber: game.roundNumber,
            endedReason,
            player1Lore: players[0].lore ?? 0,
            player2Lore: players[1].lore ?? 0,
            setId: getRuntimeSettings().currentSetId ?? '',
            chatLog: game.getLogMessages(Number.MAX_SAFE_INTEGER),
            player1Snapshot,
            player2Snapshot,
        };

        try {
            await mongoService.saveGameRecordAsync(record);
            this.persistedGameIds.add(game.id);
            logger.info(`Lobby ${this.id}: Saved game record ${game.id}`, { lobbyId: this.id, sequenceNumber: resolvedSequenceNumber });
        } catch (error) {
            logger.error(`Lobby ${this.id}: Failed to save game record`, { error: { message: error.message, stack: error.stack }, lobbyId: this.id, gameId: game.id });
        }
    }

    private sendGameStateToSpectator(socket: Socket, spectatorId: string): void {
        // if (this.game) {
        //     socket.send('gamestate', this.game.getState(spectatorId));
        // }
        throw new Error('sendGameStateToSpectator not implemented');
    }

    public handleGameEnd(): void {
        // Record winner based on game mode
        this.recordGameResult(this.gamesToWinMode);

        // Whether this was the final game of the match (Bo1 always; Bo3 only
        // when the set is complete). Intermediate Bo3 games transition to the
        // next game via the Bo3 transition timer and must NOT be force-cleaned.
        let isTerminalGame = false;

        // Handle stats and other end-game logic based on game mode
        switch (this.gamesToWinMode) {
            case GamesToWinMode.BestOfOne:
                this.updateEndGameStatsIfNeeded();
                isTerminalGame = true;
                break;
            case GamesToWinMode.BestOfThree: {
                const bo3History = this.winHistory as IBestOfThreeHistory;
                this.updateEndGameStatsIfNeeded(bo3History.currentGameNumber);

                const setComplete = this.isBo3SetComplete();
                isTerminalGame = setComplete;

                // Start 10s countdown to auto-transition if the set is not complete (always, so clients always see the same countdown)
                if (this.useActionTimers && !setComplete) {
                    this.startBo3TransitionTimer();
                }
                break;
            }
            default:
                Contract.fail(`Unknown games to win mode: ${this.gamesToWinMode}`);
        }

        const sequenceNumber = this.gamesToWinMode === GamesToWinMode.BestOfThree
            ? (this.winHistory as IBestOfThreeHistory).currentGameNumber
            : 1;
        this.persistGameRecordAsync(sequenceNumber).catch((error) => {
            logger.error(`Lobby ${this.id}: Failed to persist game record`, { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
        });

        // Send updated lobby state so clients see the new score immediately
        this.sendLobbyState();

        if (isTerminalGame) {
            this.schedulePostGameCleanup();
        }
    }

    /**
     * Schedule a safety-net cleanup for the lobby after a game has ended. If no
     * one clicks Rematch / Requeue / Return Home within the grace period, the
     * lobby is force-removed so it cannot become a shadow game stuck in the
     * in-memory map. Must be cleared on rematch, Bo3 transition, or explicit
     * cleanup to avoid tearing down a fresh game.
     */
    private schedulePostGameCleanup(): void {
        this.clearPostGameCleanupTimer();
        this.postGameCleanupTimer = this.buildSafeTimeout(
            () => {
                this.postGameCleanupTimer = null;
                // Only clean up if the game is actually still in a finished state.
                // A rematch / Bo3 transition should have cleared this timer before
                // now, but guard against a race anyway.
                if (!this.game || this.game.winnerNames?.length > 0) {
                    logger.info(`Lobby: post-game cleanup grace period elapsed, removing lobby ${this.id}`, { lobbyId: this.id });
                    this.server.removeLobby(this, 'Post-game session expired');
                }
            },
            Lobby.POST_GAME_CLEANUP_TIMEOUT_MS,
            'Lobby: error in post-game cleanup timer'
        );
    }

    private clearPostGameCleanupTimer(): void {
        if (this.postGameCleanupTimer) {
            clearTimeout(this.postGameCleanupTimer);
            this.postGameCleanupTimer = null;
        }
    }

    /**
     * Checks if the Bo3 set is complete (a player has 2 wins).
     * If a player has won 2 games and setEndResult hasn't been set yet, it sets the WonTwoGames result.
     */
    private isBo3SetComplete(): boolean {
        Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);

        const winsPerPlayer = this.countWinsPerPlayer(this.winHistory.winnerIdsInOrder);

        const hasWinner = Object.values(winsPerPlayer).some((wins) => wins >= 2);

        // If someone has 2 wins and we haven't recorded the end result yet, record it now
        if (hasWinner && !this.winHistory.setEndResult) {
            this.winHistory.setEndResult = {
                endedReason: Bo3SetEndedReason.WonTwoGames
            };
        }

        return hasWinner;
    }

    /**
     * Starts the 10-second timer for auto-transitioning to the next Bo3 game.
     * Exposes countdown end timestamp so all clients show the same countdown.
     */
    private startBo3TransitionTimer(): void {
        this.clearBo3TransitionTimer();

        const durationMs = Lobby.Bo3TransitionCountdownSeconds * 1000;
        this.bo3TransitionCountdownEndsAt = Date.now() + durationMs;

        this.bo3TransitionTimer = this.buildSafeTimeout(
            () => this.onBo3TransitionTimerExpired(),
            durationMs,
            'Lobby: error in Bo3 transition timer'
        );

        this.gameChat.addAlert(AlertType.Notification, `The game will proceed to the next in the set in ${Lobby.Bo3TransitionCountdownSeconds} seconds.`);
        logger.info(`Lobby: started ${Lobby.Bo3TransitionCountdownSeconds}s Bo3 transition timer`, { lobbyId: this.id });
    }

    /**
     * Clears the Bo3 transition timer if it exists.
     */
    private clearBo3TransitionTimer(): void {
        if (this.bo3TransitionTimer) {
            clearTimeout(this.bo3TransitionTimer);
            this.bo3TransitionTimer = undefined;
            this.bo3TransitionCountdownEndsAt = undefined;
            logger.info('Lobby: cleared Bo3 transition timer', { lobbyId: this.id });
        }
    }

    /**
     * Performs the transition to the next Bo3 game. This is the shared logic
     * called when both players confirm or when the transition timer expires.
     * @param alertPrefix The message prefix for the alert (e.g., "Both players confirmed" or "Time expired")
     */
    private async transitionToNextBo3Game(alertPrefix: string): Promise<void> {
        this.clearBo3TransitionTimer();
        this.clearPostGameCleanupTimer();

        Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);
        this.winHistory.currentGameNumber++;
        this.bo3Transitioning = true;

        // Reset for next game (winner was already recorded in handleGameEnd)
        this.game = null;
        this.bo3NextGameConfirmedBy?.clear();

        // Clear the 'ready' state for all users
        this.users.forEach((u) => {
            u.ready = false;
        });

        // Track when lobby was loaded for timer calculation
        this.bo3LobbyLoadedAt = new Date();

        this.gameChat.addAlert(AlertType.Notification, `${alertPrefix}. Proceeding to game ${this.winHistory.currentGameNumber}.`);
        logger.info(`Lobby: ${alertPrefix.toLowerCase()}, proceeding to Bo3 game ${this.winHistory.currentGameNumber}`, { lobbyId: this.id });

        // Start next game immediately with same decks — skip lobby/Ready screen
        await this.startGameAsync();
    }

    /**
     * Initializes the Bo3 lobby ready timer with handlers.
     * Called once when Bo3 mode is initialized. Does nothing if action timers are disabled.
     */
    private initializeBo3LobbyReadyTimer(): void {
        if (!this.useActionTimers) {
            return;
        }

        this.bo3LobbyReadyTimer = new SimpleActionTimer(
            30,
            (callback, delayMs) => this.buildSafeTimeout(callback, delayMs, 'Lobby: error in Bo3 lobby ready timer')
        );

        // Handler at 20 seconds remaining (warning)
        this.bo3LobbyReadyTimer.addSpecificTimeHandler(20, (setStatus) => {
            setStatus(PlayerTimeRemainingStatus.Warning);
            this.gameChat.addAlert(AlertType.Warning, '20 seconds remaining to sideboard and ready up.');
            this.sendLobbyState();
        });

        // Handler at 10 seconds remaining (danger)
        this.bo3LobbyReadyTimer.addSpecificTimeHandler(10, (setStatus) => {
            setStatus(PlayerTimeRemainingStatus.Danger);
            this.gameChat.addAlert(AlertType.Danger, '10 seconds remaining to sideboard and ready up.');
            this.sendLobbyState();
        });

        // Handler at 0 seconds (timer expired)
        this.bo3LobbyReadyTimer.addSpecificTimeHandler(0, () => {
            void this.onBo3LobbyReadyTimerExpired().catch((error) => {
                logger.error('Lobby: error handling Bo3 lobby ready timer expiry', { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
            });
        });
    }

    /**
     * Called when the Bo3 lobby ready timer expires.
     * Handles three cases: both ready, one ready, neither ready.
     */
    private async onBo3LobbyReadyTimerExpired(): Promise<void> {
        Contract.assertTrue(this.winHistory.gamesToWinMode === GamesToWinMode.BestOfThree);

        const readyUsers = this.users.filter((u) => u.ready);
        const notReadyUsers = this.users.filter((u) => !u.ready);

        if (readyUsers.length >= 2) {
            // Both players are ready - start the game
            logger.info('Lobby: Bo3 lobby ready timer expired, both players ready - starting game', { lobbyId: this.id });
            await this.startGameAsync();
        } else if (readyUsers.length === 1 && notReadyUsers.length === 1) {
            // One player ready, one not - timeout the player who is not ready
            const timeoutPlayer = notReadyUsers[0];
            logger.info(`Lobby: Bo3 lobby ready timer expired, player ${timeoutPlayer.username} timed out`, { lobbyId: this.id, userName: timeoutPlayer.username, userId: timeoutPlayer.id });

            this.winHistory.setEndResult = {
                endedReason: Bo3SetEndedReason.OnePlayerLobbyTimeout,
                timeoutPlayerId: timeoutPlayer.id
            };

            this.gameChat.addAlert(AlertType.Danger, `${timeoutPlayer.username} did not ready in time. The set has ended.`);
            this.sendLobbyState();
            this.persistBo3MatchEndResultAsync().catch((error) => {
                logger.error(`Lobby ${this.id}: Failed to persist Bo3 match end result (one-player timeout)`, {
                    error: { message: error.message, stack: error.stack },
                    lobbyId: this.id,
                });
            });
            this.updateBo3ConcessionMatchStatsAsync(timeoutPlayer.id).catch((error) => {
                logger.error(`Lobby ${this.id}: Failed to update Bo3 timeout match stats`, {
                    error: { message: error.message, stack: error.stack },
                    lobbyId: this.id,
                });
            });
        } else {
            // Neither player is ready - both timed out
            logger.info('Lobby: Bo3 lobby ready timer expired, neither player ready - set ended', { lobbyId: this.id });

            this.winHistory.setEndResult = {
                endedReason: Bo3SetEndedReason.BothPlayersLobbyTimeout
            };

            this.gameChat.addAlert(AlertType.Danger, 'Neither player readied in time. The set has ended.');
            this.sendLobbyState();
            this.persistBo3MatchEndResultAsync().catch((error) => {
                logger.error(`Lobby ${this.id}: Failed to persist Bo3 match end result (both-players timeout)`, {
                    error: { message: error.message, stack: error.stack },
                    lobbyId: this.id,
                });
            });
        }
    }

    /**
     * Called when the Bo3 transition timer expires. Auto-transitions both players to the next game.
     */
    private onBo3TransitionTimerExpired(): void {
        // Safety checks: ensure we're still in a valid state for transition
        if (!this.game || this.game.finishedAt == null) {
            logger.warn('Lobby: Bo3 transition timer expired but game is not in finished state', { lobbyId: this.id });
            return;
        }

        if (this.winHistory.gamesToWinMode !== GamesToWinMode.BestOfThree) {
            logger.warn('Lobby: Bo3 transition timer expired but not in Bo3 mode', { lobbyId: this.id });
            return;
        }

        if (this.bo3NextGameConfirmedBy && this.bo3NextGameConfirmedBy.size >= 2) {
            logger.warn('Lobby: Bo3 transition timer expired but both players already confirmed', { lobbyId: this.id });
            return;
        }

        if (this.isBo3SetComplete()) {
            logger.warn('Lobby: Bo3 transition timer expired but set is already complete', { lobbyId: this.id });
            return;
        }

        if (this.winHistory.setEndResult) {
            logger.warn('Lobby: Bo3 transition timer expired but set already has an end result (concede or timeout)', { lobbyId: this.id });
            return;
        }

        logger.info('Lobby: Bo3 transition timer expired, auto-transitioning to next game', { lobbyId: this.id });

        void this.transitionToNextBo3Game('Time expired').catch((error) => {
            logger.error('Lobby: error transitioning to next Bo3 game after transition timer expired', { error: { message: error.message, stack: error.stack }, lobbyId: this.id });
        });
    }

    public sendGameState(game: Game, forceSend = false): void {
        // we send the game state to all users and spectators
        // if the message is ack'd, we set the user state to connected in case they were incorrectly marked as disconnected
        for (const user of this.users) {
            if (user.socket && (user.socket.socket.connected || forceSend)) {
                user.socket.send('gamestate', game.getState(user.id), () => this.safeSetUserConnected(user.id));
            }
        }

        // Bot game inactivity watchdog: reset the timer on every state push while the game is live.
        if (this.isBotGame) {
            if (game.winnerNames.length === 0) {
                this.resetBotGameInactivityTimer();
            } else {
                this.clearBotGameInactivityTimer();
            }
        }
        // for (const user of this.spectators) {
        //     if (user.socket && (user.socket.socket.connected || forceSend)) {
        //         user.socket.send('gamestate', game.getState(user.id), () => this.safeSetUserConnected(user.id));
        //     }
        // }
    }

    private resetBotGameInactivityTimer(): void {
        if (this.botGameInactivityTimer) {
            clearTimeout(this.botGameInactivityTimer);
        }
        this.botGameInactivityTimer = this.buildSafeTimeout(
            () => this.onBotGameInactivityTimeout(),
            Lobby.BOT_GAME_INACTIVITY_TIMEOUT_MS,
            'Lobby: error in bot game inactivity timer'
        );
    }

    private clearBotGameInactivityTimer(): void {
        if (this.botGameInactivityTimer) {
            clearTimeout(this.botGameInactivityTimer);
            this.botGameInactivityTimer = null;
        }
    }

    private onBotGameInactivityTimeout(): void {
        if (!this.game || this.game.winnerNames.length > 0) {
            return;
        }

        logger.warn('Lobby: bot game inactivity timeout — ending game in favor of bot', { lobbyId: this.id });

        const botPlayer = this.botUserId ? this.game.getPlayerById(this.botUserId) : null;
        if (!botPlayer) {
            logger.warn('Lobby: bot game inactivity timeout but bot player not found in game', { lobbyId: this.id, botUserId: this.botUserId });
            return;
        }

        this.game.addAlert(AlertType.Danger, 'Game ended due to inactivity.');
        this.game.endGame(botPlayer, GameEndReason.TimerAutoForfeit);
        this.sendGameState(this.game);
    }

    private safeSetUserConnected(userId: string): void {
        const user = this.users.find((u) => u.id === userId);
        if (user) {
            user.state = 'connected';
        }
    }

    public sendLobbyState(forceSend = false): void {
        for (const user of this.users) {
            if (user.socket && (user.socket.socket.connected || forceSend)) {
                user.socket.send('lobbystate', this.getLobbyState(user));
            }
        }
    }

    // Report bug method; front-end RPC from sendLobbyMessage()
    private async reportBug(socket: Socket, ...args: any): Promise<void> {
        try {
            // Parse description as JSON if it's in JSON format
            const bugReportMessage = args[0];
            let parsedDescription = '';
            let screenResolution = null;
            let viewport = null;
            if (bugReportMessage && typeof bugReportMessage === 'object') {
                parsedDescription = bugReportMessage.description || '';
                screenResolution = bugReportMessage.screenResolution || null;
                viewport = bugReportMessage.viewport || null;
            } else {
                // Take this as a string (backward compatibility)
                parsedDescription = bugReportMessage;
            }

            if (!parsedDescription || parsedDescription.trim().length === 0) {
                throw new Error('description is invalid');
            }

            // Create game state snapshot
            const gameState = this.game
                ? this.game.captureGameState(socket.user.getId())
                : { phase: 'action', player1: {}, player2: {} };

            const gameMessages = this.game.getLogMessages();
            const opponent = this.users.find((u) => u.id !== socket.user.id);
            // Create bug report
            const bugReport = formatBugReport(
                parsedDescription,
                gameState,
                socket.user,
                opponent.socket.user,
                gameMessages,
                this.id,
                this.gameFormat,
                this.matchmakingType,
                // this.game?.snapshotManager.gameStepsSinceLastUndo,
                this.game?.id,
                screenResolution,
                viewport
            );

            // Send to Discord
            const success = await this.discordDispatcher.formatAndSendBugReportAsync(bugReport);
            if (!success) {
                throw new Error('Bug report failed to send to discord. See logs for details.');
            }

            // we find the user
            const existingUser = this.users.find((u) => u.id === socket.user.getId());
            existingUser.reportedBugs += success ? 1 : 0;

            // Send success message to client
            socket.send('bugReportResult', {
                id: uuid(),
                success: success,
                message: 'Successfully sent bug report'
            });

            this.game.addAlert(AlertType.Notification, '{0} has submitted a bug report', existingUser.username);

            this.sendLobbyState();
        } catch (error) {
            logger.error('Error processing bug report', {
                error: { message: error.message, stack: error.stack },
                lobbyId: this.id,
                userId: socket.user.id
            });
            // Send error message to client
            socket.send('bugReportResult', {
                id: uuid(),
                success: false,
                message: 'An error occurred while processing your bug report.'
            });
        }
    }
}