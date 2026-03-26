import type Socket from '../socket';
import type { LorcanaGameFormat } from '../LorcanaGameFormat';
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


export enum MatchType {
    Custom = 'Custom',
    Private = 'Private',
    Quick = 'Quick',
}

export interface RematchRequest {
    initiator?: string;
    mode: 'reset' | 'regular';
}

export class Lobby {
    private static readonly MaxGameMessageErrors = 100;

    private readonly _id: string;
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

    private game?: Game;
    public users: LobbyUserWrapper[] = [];
    // public spectators: LobbySpectatorWrapper[] = [];
    private lobbyOwnerId: string;
    public gameType: MatchType;
    public gameFormat: LorcanaGameFormat;
    private rematchRequest?: RematchRequest = null;
    private userLastActivity = new Map<string, Date>();
    private matchingCountdownText?: string;
    private matchingCountdownTimeoutHandle?: NodeJS.Timeout;
    private usersLeftCount = 0;
    private gameMessageErrorCount = 0;

    /** Claim victory state: set when an action timer expires */
    private claimVictoryAvailable = false;
    private claimVictoryTargetPlayerId: string | null = null;
    private claimVictoryAutoForfeitTimer: NodeJS.Timeout | null = null;
    private static readonly clientLobbyCommands = new Set([
        'setReadyStatus',
        'sendChatMessage',
        'requestRematch',
        'changeDeck',
    ]);

    public constructor(
        lobbyName: string,
        lobbyGameType: MatchType,
        lobbyGameFormat: LorcanaGameFormat,
        cardDataGetter: CardDataGetter,
        deckValidator: DeckValidator,
        gameServer: GameServer,
        discordDispatcher: DiscordDispatcher,
        testGameBuilder?: any
    ) {
        Contract.assertTrue(
            [MatchType.Custom, MatchType.Private, MatchType.Quick].includes(lobbyGameType),
            `Lobby game type ${lobbyGameType} doesn't match any MatchType values`
        );
        this._id = uuid();
        this._lobbyName = lobbyName || `Game #${this._id.substring(0, 6)}`;
        this.gameChat = new GameChat(() => this.sendLobbyState());
        this.connectionLink = lobbyGameType !== MatchType.Quick ? this.createLobbyLink() : null;
        this.isPrivate = lobbyGameType === MatchType.Private;
        this.gameType = lobbyGameType;
        this.cardDataGetter = cardDataGetter;
        this.testGameBuilder = testGameBuilder;
        this.deckValidator = deckValidator;
        this.gameFormat = lobbyGameFormat;
        this.server = gameServer;
        this.discordDispatcher = discordDispatcher;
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

    public getLobbyState(user: LobbyUserWrapper): any {
        return {
            id: this._id,
            lobbyName: this._lobbyName,
            users: this.users.map((u) => this.buildLobbyUserData(u, user?.id === u.id)),
            // this.users.map((u) => ({
            //     id: u.id,
            //     username: u.username,
            //     avatar: u.avatar,
            //     state: u.state,
            //     ready: u.ready,
            //     deck: u.deck?.getDecklist(),
            //     reportedBugs: u.reportedBugs,
            //     deckErrors: u.deckValidationErrors,
            //     importDeckErrors: u.importDeckValidationErrors,
            //     unimplementedCards: this.deckValidator.getUnimplementedCardsInDeck(u.deck?.getDecklist()),
            //     minDeckSize: 60,  // u.deck?.base.id ? this.deckValidator.getMinimumSideboardedDeckSize(u.deck?.base.id) : 50,
            // })),
            spectators: {},  // Not supported yet
            gameOngoing: !!this.game,
            gameChat: this.gameChat,
            lobbyOwnerId: this.lobbyOwnerId,
            isPrivate: this.isPrivate,
            connectionLink: this.connectionLink,
            gameType: this.gameType,
            gameFormat: this.gameFormat,
            rematchRequest: this.rematchRequest,
            matchingCountdownText: this.matchingCountdownText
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

        // we check if listeners for the events already exist
        if (socket.eventContainsListener('game') || socket.eventContainsListener('lobby')) {
            socket.removeEventsListeners(['game', 'lobby']);
        }

        socket.registerEvent('game', (socket, command, ...args) => this.onGameMessage(socket, command, ...args));
        socket.registerEvent('lobby', (socket, command, ...args) => this.onLobbyMessage(socket, command, ...args));

        if (existingUser) {
            existingUser.state = 'connected';
            this.checkUpdateSocket(existingUser, socket);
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
            return Promise.resolve();
        }

        if (this.gameType === MatchType.Quick) {
            if (!socket.eventContainsListener('requeue')) {
                socket.registerEvent(
                    'requeue',
                    () => {
                        if (!existingUser?.deck || !existingUser.deck.originalDeckList) {
                            logger.error(`Lobby: Cannot requeue user ${user.getId()} - no deck found`, { lobbyId: this.id, userId: user.getId() });
                            socket.send('connection_error', 'Unable to requeue: deck not found');
                            return;
                        }
                        this.server.requeueUser(socket, this.format, user, existingUser.deck.originalDeckList);
                    }
                );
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

    private quickLobbyCountdownAsync(remainingSeconds = 5) {
        if (remainingSeconds > -1) {
            this.matchingCountdownText = `Starts in ${remainingSeconds}`;
        } else if (remainingSeconds > -4) {
            this.matchingCountdownText = 'Waiting for opponent to connect...';

            this.sendLobbyState(true);

            if (this.users.length === 2 && this.users.every((u) => u.state === 'connected')) {
                return this.onStartGameAsync();
            }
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

    private setReadyStatus(socket: Socket, ...args) {
        Contract.assertTrue(args.length === 1 && typeof args[0] === 'boolean', 'Ready status arguments aren\'t boolean or present');
        const currentUser = this.users.find((u) => u.id === socket.user.getId());
        if (!currentUser) {
            return;
        }
        currentUser.ready = args[0];
        logger.info(`Lobby: user ${currentUser.username} set ready status: ${args[0]}`, { lobbyId: this.id, userName: currentUser.username, userId: currentUser.id });
        this.gameChat.addAlert(AlertType.ReadyStatus, `${currentUser.username} is ${args[0] ? 'ready to start' : 'not ready to start'}`);
        this.updateUserLastActivity(currentUser.id);
    }

    private sendChatMessage(socket: Socket, ...args) {
        const existingUser = this.users.find((u) => u.id === socket.user.getId());
        Contract.assertNotNullLike(existingUser, `Unable to find user with id ${socket.user.getId()} in lobby ${this.id}`);
        Contract.assertTrue(args.length === 1 && typeof args[0] === 'string', 'Chat message arguments are not present or not of type string');
        if (!existingUser) {
            return;
        }

        logger.info(`Lobby: user ${existingUser.username} sent chat message: ${args[0]}`, { lobbyId: this.id, userName: existingUser.username, userId: existingUser.id });
        this.gameChat.addChatMessage(existingUser, args[0]);
        this.sendLobbyState();
    }

    private requestRematch(socket: Socket, ...args: any[]): void {
        // Expect the rematch mode to be passed as the first argument: 'reset' or 'regular'
        Contract.assertTrue(args.length === 1, 'Expected rematch mode argument but argument length is: ' + args.length);
        const mode = args[0];
        Contract.assertTrue(mode === 'reset' || mode === 'regular', 'Invalid rematch mode, expected reset or regular but receieved: ' + mode);

        const user = this.getUser(socket.user.getId());

        // Set the rematch request property (allow only one request at a time)
        if (!this.rematchRequest) {
            this.rematchRequest = {
                initiator: user.id,
                mode,
            };
            logger.info(`Lobby: user ${socket.user.getId()} requested a rematch (${mode})`, { lobbyId: this.id, userName: user.username, userId: user.id });
            this.game.addAlert(AlertType.Notification, `${user.username} has requested a ${mode === 'reset' ? 'quick' : ''} rematch!`);
        }
        this.sendLobbyState();
    }

    private rematch() {
        // Clear the rematch request and reset the game.
        this.rematchRequest = null;
        this.game = null;
        if (this.gameType === MatchType.Quick) {
            this.gameType = MatchType.Custom;
        }
        // Clear the 'ready' state for all users.
        this.users.forEach((user) => {
            user.ready = false;
        });
        this.sendLobbyState();
    }

    private changeDeck(socket: Socket, ...args) {
        const activeUser = this.users.find((u) => u.id === socket.user.getId());

        // we check if the deck is valid.
        activeUser.importDeckValidationErrors = this.deckValidator.validateInternalDeck(args[0], this.gameFormat);

        // if the deck doesn't have any errors set it as active.
        if (Object.keys(activeUser.importDeckValidationErrors).length === 0) {
            activeUser.deck = new Deck(args[0], this.cardDataGetter);
            activeUser.deckValidationErrors = this.deckValidator.validateInternalDeck(activeUser.deck.getDecklist(),
                this.gameFormat);
            activeUser.importDeckValidationErrors = null;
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
        return this.game !== undefined;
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

        if (!user) {
            return;
        }

        if (this.lobbyOwnerId === id) {
            const newOwner = this.users.find((u) => u.id !== id);
            this.lobbyOwnerId = newOwner?.id;
        }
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

    public cleanLobby(): void {
        this.game = null;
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


    private async onStartGameAsync() {
        try {
            const blockReason = this.server.getNewGameStartBlockReason('Start not allowed');
            if (blockReason) {
                // Inform users in lobby chat and abort game start.
                this.gameChat.addAlert(AlertType.Notification, blockReason.message);

                // For quick matchmaking, treat this as a matchmaking failure so clients can react.
                if (this.gameType === MatchType.Quick) {
                    this.matchmakingFailed(new Error(blockReason.message));
                }
                return;
            }
            this.rematchRequest = null;
            const game = new Game(this.buildGameSettings(), { router: this });
            this.game = game;
            game.started = true;

            logger.info(`Lobby: starting game id: ${game.id}`, { lobbyId: this.id });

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

            this.sendGameState(game);
        } catch (error) {
            if (this.gameType === MatchType.Quick) {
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
                    this.gameType
                ).catch((e) => {
                    logger.error('Lobby: error sending game start error to discord', { error: { message: e.message, stack: e.stack }, lobbyId: this.id });
                });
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
            gameMode: GameMode.Constructed,
            players,
            cardDataGetter: this.cardDataGetter,
            useActionTimer: this.gameType === MatchType.Quick || this.gameType === MatchType.Custom,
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
            if (!Lobby.clientLobbyCommands.has(command)) {
                logger.warn('Lobby: rejected unsupported lobby command', { lobbyId: this.id, userId: socket.user.getId(), command });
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

            this.updateUserLastActivity(socket.user.getId());

            // if (command === 'leavegame') {
            //     return this.onLeaveGame(socket);
            // }

            if (command === 'claimVictory') {
                return this.handleClaimVictory(socket);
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

    public handleMatchmakingDisconnect() {
        if (this.gameType !== MatchType.Quick) {
            logger.error('Lobby: attempting to use quick lobby disconnect on non-quick lobby', { lobbyId: this.id });
            return;
        }

        if (this.game) {
            return;
        }

        if (this.matchingCountdownTimeoutHandle) {
            clearTimeout(this.matchingCountdownTimeoutHandle);
        }

        this.matchingCountdownText = 'Opponent has disconnected, re-entering queue';
        this.sendLobbyState();

        this.buildSafeTimeout(() => {
            for (const user of this.users) {
                logger.error(`Lobby: requeueing user ${user.id} after matched user disconnected`);
                if (!user.deck || !user.deck.originalDeckList) {
                    logger.error(`Lobby: Cannot requeue user ${user.id} - no deck found`, { lobbyId: this.id, userId: user.id });
                    user.socket.send('connection_error', 'Unable to requeue: deck not found');
                    continue;
                }
                this.server.requeueUser(user.socket, this.format, user.socket.user, user.deck?.originalDeckList);
                user.socket.send('matchmakingFailed', 'Player disconnected');
            }

            this.server.removeLobby(this);
        },
        2000, 'Lobby: error requeueing user after disconnect');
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
                this.gameType,  // matchmakingType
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
            this.gameType,  // .matchmakingType,
            // this.game.gameStepsSinceLastUndo we still don't have Undo in place
        )
            .catch((e) => logger.error('Server error could not be sent to Discord: Unhandled error', { error: { message: e.message, stack: e.stack }, lobbyId: this.id }));

        // send a failure game state to the players
        this.sendGameState(this.game);

        throw error;
    }


    /**
     * Private method to update a players stats on Karabast
     */
    private async updateLorcanaPlayerStatsAsync(updatingPlayer: Player, opponentPlayer: Player, score: ScoreType): Promise<void> {  //  Promise<IStatsMessageFormat>
        // TODO: implement this once we are ready to store a bit fo stats

        // try {
        //     Contract.assertNotNullLike(updatingPlayer.lobbyDeck, `Updating player ${updatingPlayer.id} has no deck assigned at stats update time`);
        //     Contract.assertNotNullLike(opponentPlayer.lobbyDeck, `Opponent player ${opponentPlayer.id} has no deck assigned at stats update time`);

        //     if (!updatingPlayer.lobbyUser.isAuthenticatedUser()) {
        //         return { type: StatsSaveStatus.Warning,
        //             source: StatsSource.Karabast,
        //             message: 'deck stats can only be saved for logged-in users' };
        //     }
        //     if (!updatingPlayer.lobbyDeck.isPresentInDb) {
        //         return { type: StatsSaveStatus.Warning,
        //             source: StatsSource.Karabast,
        //             message: 'stats can only be updated for saved decks' };
        //     }

        //     // Get the deck service
        //     const opponentPlayerLeaderId = await this.cardDataGetter.getCardBySetCodeAsync(opponentPlayer.lobbyDeck.leader.id);
        //     const opponentPlayerBaseId = await this.cardDataGetter.getCardBySetCodeAsync(opponentPlayer.lobbyDeck.base.id);
        //     await this.server.deckService.updateDeckStatsAsync(
        //         updatingPlayer.lobbyUser.getId(),
        //         updatingPlayer.lobbyDeck.id,
        //         score,
        //         opponentPlayerLeaderId.internalName,
        //         opponentPlayerBaseId.internalName,
        //     );
        //     logger.info(`Lobby ${this.id}: Successfully updated deck stats in Karabast for game ${this.id}`, { lobbyId: this.id, userId: updatingPlayer.lobbyUser.getId() });
        //     return { type: StatsSaveStatus.Success,
        //         source: StatsSource.Karabast,
        //         message: 'deck stats successfully updated' };
        // } catch (error) {
        //     logger.error(`Lobby ${this.id}: Error updating deck Karabast stats for a player:`, { error: { message: error.message, stack: error.stack }, lobbyId: this.id, userId: updatingPlayer.lobbyUser.getId() });
        //     return { type: StatsSaveStatus.Error,
        //         source: StatsSource.Karabast,
        //         message: 'an error occurred while updating stats' };
        // }
    }

    private async endGameUpdateStatsAsync(game: Game): Promise<void> {
        try {
            // Only update stats if the game has a winner and made it into the second round at least
            if (game.winnerNames.length === 0 || !game.finishedAt || this.game.roundNumber <= 1) {
                return;
            }

            logger.info(`Lobby ${this.id}: Updating deck stats for game ${game.id}`);

            // Get the players from the game
            const players = game.getPlayers();
            if (players.length !== 2) {
                logger.warn(`Lobby ${this.id}: Cannot update stats for game with ${players.length} players`);
                return;
            }

            const [player1, player2] = players;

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

            // Validate that lobby users are attached to players
            Contract.assertNotNullLike(player1.lobbyUser, `Lobby ${this.id}: player1 ${player1.id} has no lobbyUser attached at stats send time`);
            Contract.assertNotNullLike(player2.lobbyUser, `Lobby ${this.id}: player2 ${player2.id} has no lobbyUser attached at stats send time`);
            Contract.assertNotNullLike(player1.lobbyDeck, `Lobby ${this.id}: player1 ${player1.id} has no deck assigned at stats send time`);
            Contract.assertNotNullLike(player2.lobbyDeck, `Lobby ${this.id}: player2 ${player2.id} has no deck assigned at stats send time`);

            // SWUStats TODO missing this part!

            await this.updateLorcanaPlayerStatsAsync(player1, player2, player1Score);
            await this.updateLorcanaPlayerStatsAsync(player2, player1, player2Score);

            logger.info(`Lobby ${this.id}: Successfully updated deck stats for game ${game.id}`);
        } catch (error) {
            logger.error(`Lobby ${this.id}: Error updating deck stats:`, error);
        }
    }

    private sendGameStateToSpectator(socket: Socket, spectatorId: string): void {
        // if (this.game) {
        //     socket.send('gamestate', this.game.getState(spectatorId));
        // }
        throw new Error('sendGameStateToSpectator not implemented');
    }

    public sendGameState(game: Game, forceSend = false): void {
        // we check here if the game ended and update the stats.
        if (game.winnerNames.length > 0 && game.finishedAt && !game.statsUpdated) {
            // Update deck stats asynchronously
            game.statsUpdated = true;
            this.endGameUpdateStatsAsync(game).catch((error) => {
                logger.error(`Lobby ${this.id}: Failed to update deck stats:`, error);
            });
        }

        // we send the game state to all users and spectators
        // if the message is ack'd, we set the user state to connected in case they were incorrectly marked as disconnected
        for (const user of this.users) {
            if (user.socket && (user.socket.socket.connected || forceSend)) {
                user.socket.send('gamestate', game.getState(user.id), () => this.safeSetUserConnected(user.id));
            }
        }
        // for (const user of this.spectators) {
        //     if (user.socket && (user.socket.socket.connected || forceSend)) {
        //         user.socket.send('gamestate', game.getState(user.id), () => this.safeSetUserConnected(user.id));
        //     }
        // }
    }

    private safeSetUserConnected(userId: string): void {
        try {
            const user = this.getUser(userId);
            user.state = 'connected';
        } catch (error) {
            logger.error(`Lobby: error setting user ${userId} connected`, { error: { message: error.message, stack: error.stack }, lobbyId: this.id, userId });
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
                this.gameType,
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