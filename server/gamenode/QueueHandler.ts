import { GamesToWinMode, LorcanaGameFormat, MatchmakingType } from '../LorcanaGameFormat';
import type Socket from '../socket';
import { logger } from '../logger';
import type { User } from '../utils/user/User';
import * as Contract from '../game/core/utils/Contract';
import type { IMatchmakingPlayerEntry, IMatchmakingRule } from './MatchmakingRules';
import { MatchmakingRule } from './MatchmakingRules';
import type { IDecklistInternal } from '../utils/deck/DeckInterfaces';
import type { RankTier } from '../ranking/RankingTypes';

export interface IRankedLobbyUserSnapshot {
    tier: RankTier;
    subTier: number | null;
    masterRank: number | null;
}

export interface QueuedPlayerToAdd {
    deck: IDecklistInternal;
    socket?: Socket;
    user: User;
    mmr?: number;
    queueJoinedAt?: number;
    rankedLobbySnapshot?: IRankedLobbyUserSnapshot;
}

export enum QueuedPlayerState {
    Connected = 'connected',
    WaitingForConnection = 'waitingForConnection',
}

export interface QueueLength {
    format: IQueueFormatKey;
    length: number;
}

export interface QueuedPlayer extends QueuedPlayerToAdd {
    state: QueuedPlayerState;
}

interface QueuedPlayerEntry {
    format: IQueueFormatKey;
    player: QueuedPlayer;
}

export interface IQueueFormatKey {
    matchmakingType: MatchmakingType;
    LorcanaFormat: LorcanaGameFormat;
    gamesToWinMode: GamesToWinMode;
}

/**
 * Stable string key for a queue format (matches map keys e.g. in ongoing-games grouping).
 * Inverse of {@link parseQueueKey}.
 */
export function getQueueKey(key: IQueueFormatKey): string {
    return `${key.matchmakingType}:${key.LorcanaFormat}:${key.gamesToWinMode}`;
}

/**
 * Parses a string produced by {@link getQueueKey} back into a queue format key.
 */
export function parseQueueKey(str: string): IQueueFormatKey {
    const parts = str.split(':');
    Contract.assertTrue(parts.length === 3, `Invalid queue key string (expected "matchmakingType:LorcanaFormat:gamesToWinMode"): ${str}`);

    const [matchmakingTypeRaw, lorcanaFormatRaw, gamesToWinModeRaw] = parts;
    Contract.assertTrue(
        (Object.values(MatchmakingType) as string[]).includes(matchmakingTypeRaw),
        `Invalid matchmaking type in queue key: ${matchmakingTypeRaw}`
    );
    Contract.assertTrue(
        (Object.values(LorcanaGameFormat) as string[]).includes(lorcanaFormatRaw),
        `Invalid Lorcana format in queue key: ${lorcanaFormatRaw}`
    );
    Contract.assertTrue(
        (Object.values(GamesToWinMode) as string[]).includes(gamesToWinModeRaw),
        `Invalid gamesToWinMode in queue key: ${gamesToWinModeRaw}`
    );

    return {
        matchmakingType: matchmakingTypeRaw as MatchmakingType,
        LorcanaFormat: lorcanaFormatRaw as LorcanaGameFormat,
        gamesToWinMode: gamesToWinModeRaw as GamesToWinMode,
    };
}

export interface PreviousMatchEntry {
    opponentUserId: string;
    endTimestamp: number;
}

export class QueueHandler {
    private readonly queues: Map<string, QueuedPlayer[]>;
    private playersWaitingToConnect: QueuedPlayerEntry[] = [];
    private playerPreviousMatch: Map<string, PreviousMatchEntry>;
    private readonly cleanupIntervalHandle: ReturnType<typeof setInterval>;

    /** Cooldown interval (in seconds) for rematch prevention */
    public static readonly COOLDOWN_INTERVAL_SECONDS = 15;

    public constructor() {
        this.queues = new Map<string, QueuedPlayer[]>();
        this.playerPreviousMatch = new Map<string, PreviousMatchEntry>();

        // Create queues for Quick and Ranked × all formats × all modes
        const matchmakingTypes = [MatchmakingType.Quick, MatchmakingType.Ranked];
        for (const mt of matchmakingTypes) {
            for (const format of Object.values(LorcanaGameFormat)) {
                for (const mode of Object.values(GamesToWinMode)) {
                    const key = getQueueKey({ matchmakingType: mt, LorcanaFormat: format, gamesToWinMode: mode });
                    this.queues.set(key, []);
                }
            }
        }

        // Cleanup previous match entries periodically (shared map; one interval for all formats)
        this.cleanupIntervalHandle = setInterval(() => this.cleanupPreviousMatchEntries(), 3600000); // 1 hour
    }

    /** Stops the background cleanup timer. Call this in tests (afterEach) to avoid keeping the process alive. */
    public destroy(): void {
        clearInterval(this.cleanupIntervalHandle);
    }

    /** Adds an entry for a player, but they can't match until they actually connect */
    public addPlayer(format: IQueueFormatKey, player: QueuedPlayerToAdd) {
        Contract.assertNotNullLike(player);
        Contract.assertNotNullLike(format);

        const queueEntry = this.findPlayerInQueue(player.user.getId());
        if (queueEntry) {
            logger.info(`QueueHandler: User ${player.user.getId()} is already in queue for ${this.queueKeyToString(queueEntry.format)}, rejoining into queue for format ${this.queueKeyToString(format)}`);
            this.removePlayer(player.user.getId(), 'Rejoining into queue');
        }

        const notConnectedPlayerEntry = this.findNotConnectedPlayer(player.user.getId());
        if (notConnectedPlayerEntry) {
            logger.info(`QueueHandler:  ${player.user.getId()} is already in waiting-to-queue list for ${this.queueKeyToString(notConnectedPlayerEntry.format)}, rejoining into queue for format ${this.queueKeyToString(format)}`);
            this.removePlayer(player.user.getId(), 'Rejoining into queue');
        }

        this.playersWaitingToConnect.push({
            format: format,
            player: { ...player, state: QueuedPlayerState.WaitingForConnection, queueJoinedAt: player.queueJoinedAt ?? Date.now() },
        });
        logger.info(`QueueHandler: Added user ${player.user.getId()} to waiting list for format ${this.queueKeyToString(format)} until they connect`);

        // if the player has an active socket, immediately connect them
        if (player.socket) {
            this.connectPlayer(player.user.getId(), player.socket);
        }
    }

    /** Connects a player that has been added to the queue */
    public connectPlayer(userId: string, socket: Socket) {
        let playerEntry: QueuedPlayerEntry;

        const queueEntry = this.findPlayerInQueue(userId);
        if (queueEntry) {
            playerEntry = queueEntry;

            logger.info(`QueueHandler: User ${userId} with socket id ${socket.id} is already in queue for format ${this.queueKeyToString(queueEntry.format)}, rejoining into queue for format ${this.queueKeyToString(playerEntry.format)}`);
            this.removePlayer(userId, 'Rejoining into queue');
        } else {
            const notConnectedPlayer = this.findNotConnectedPlayer(userId);
            Contract.assertNotNullLike(notConnectedPlayer, `Player ${userId} is not in the queue`);

            playerEntry = notConnectedPlayer;
            this.removePlayer(userId, `Player connected with socket id ${socket.id}`);
        }

        Contract.assertNotNullLike(playerEntry.format);

        playerEntry.player.state = QueuedPlayerState.Connected;
        playerEntry.player.socket = socket;

        this.getQueueByFormat(playerEntry.format)?.push(playerEntry.player);
        logger.info(`QueueHandler: User ${userId} connected with socket id ${socket.id}, added to queue for format ${this.queueKeyToString(playerEntry.format)}`);
    }

    /** If the user exists in the queue and is connected, temporarily move them into a disconnected state while waiting for reconnection */
    public disconnectPlayer(userId: string, socketId: string) {
        const queueEntry = this.findPlayerInQueue(userId);
        if (queueEntry && queueEntry.player?.socket?.id === socketId) {
            this.removePlayer(userId, `Temporarily disconnected on socket id ${socketId}`);
            this.addPlayer(queueEntry.format, { user: queueEntry.player.user, deck: queueEntry.player.deck, mmr: queueEntry.player.mmr, queueJoinedAt: queueEntry.player.queueJoinedAt, rankedLobbySnapshot: queueEntry.player.rankedLobbySnapshot });
        }
    }

    public isConnected(userId: string, socketId: string): boolean {
        const player = this.findPlayerInQueue(userId);
        return player && player.player.socket?.id === socketId;
    }

    public removePlayer(userId: string, reasonStr: string) {
        for (const [queueKey, queue] of this.iterateQueues()) {
            const index = queue.findIndex((p) => p.user.getId() === userId);
            if (index !== -1) {
                logger.info(`QueueHandler: Removing player ${userId} from queue for format ${this.queueKeyToString(queueKey)}. Reason: ${reasonStr}`);
                queue.splice(index, 1);
                return;
            }
        }

        const index = this.playersWaitingToConnect.findIndex((p) => p.player.user.getId() === userId);
        if (index !== -1) {
            logger.info(`QueueHandler: Removing player ${userId} from queue waiting list. Reason: ${reasonStr}`);
            this.playersWaitingToConnect.splice(index, 1);
            return;
        }
    }

    /** Sets a previous match entry for a player pair */
    public setPreviousMatchEntry(
        player1UserId: string,
        player2UserId: string,
        endTimestamp: number
    ) {
        this.playerPreviousMatch.set(player1UserId, {
            opponentUserId: player2UserId,
            endTimestamp: endTimestamp
        });

        this.playerPreviousMatch.set(player2UserId, {
            opponentUserId: player1UserId,
            endTimestamp: endTimestamp
        });
    }

    private cleanupPreviousMatchEntries() {
        try {
            const now = Date.now();
            const cooldownMs = QueueHandler.COOLDOWN_INTERVAL_SECONDS * 1000;
            for (const [userId, matchEntry] of this.playerPreviousMatch.entries()) {
                if (now - matchEntry.endTimestamp > cooldownMs) {
                    this.playerPreviousMatch.delete(userId);
                }
            }
        } catch (error) {
            logger.error(`QueueHandler: Error cleaning up previous match entries: ${error}`);
        }
    }

    /** Send a heartbeat signal to the FE for all connected clients */
    public sendHeartbeat() {
        try {
            for (const [_queueKey, queue] of this.iterateQueues()) {
                for (const player of queue) {
                    if (player.socket) {
                        player.socket.send('queueHeartbeat', Date.now());
                    }
                }
            }
        } catch (error) {
            logger.error(`QueueHandler: Error sending heartbeat: ${error}`);
        }
    }

    private findPlayerInQueue(userId: string): QueuedPlayerEntry | null {
        for (const [queueKey, queue] of this.iterateQueues()) {
            const player = queue.find((p) => p.user.getId() === userId);
            if (player) {
                return { player, format: queueKey };
            }
        }
        return null;
    }

    private findNotConnectedPlayer(userId: string): QueuedPlayerEntry | null {
        return this.playersWaitingToConnect.find((p) => p.player.user.getId() === userId) ?? null;
    }

    public findPlayer(userId: string) {
        return this.findPlayerInQueue(userId) || this.findNotConnectedPlayer(userId);
    }

    // Get the next two players from a format queue
    public getNextMatchPair(format: IQueueFormatKey): [QueuedPlayer, QueuedPlayer] | null {
        const queue = this.getQueueByFormat(format);
        if (!queue || queue.length < 2) {
            return null;
        }

        const rules: IMatchmakingRule[] = [
            MatchmakingRule.rematchCooldown(QueueHandler.COOLDOWN_INTERVAL_SECONDS),
        ];

        // Add MMR-based matching for Quick and Ranked queues
        if (format.matchmakingType === MatchmakingType.Quick || format.matchmakingType === MatchmakingType.Ranked) {
            rules.push(MatchmakingRule.mmrRange(150, 250, 10000, 20000));
        }

        return this.findMatchInQueue(queue, rules);
    }

    /**
     * Finds a matching pair in the queue based on the provided rules
     *
     * @param queue The queue of players to search for a match
     * @param rules The matchmaking rules to apply when finding a match
     * @returns A tuple of the matched players, or null if no match is found
     */
    private findMatchInQueue(queue: QueuedPlayer[], rules: IMatchmakingRule[]): [QueuedPlayer, QueuedPlayer] | null {
        for (let i = 0; i < queue.length; i++) {
            for (let j = i + 1; j < queue.length; j++) {
                const player1 = queue[i];
                const player2 = queue[j];
                const p1Entry: IMatchmakingPlayerEntry = { player: player1, previousMatch: this.playerPreviousMatch.get(player1.user.getId()) };
                const p2Entry: IMatchmakingPlayerEntry = { player: player2, previousMatch: this.playerPreviousMatch.get(player2.user.getId()) };

                const canMatch = rules.every((rule) => rule.canMatch(p1Entry, p2Entry));

                if (canMatch) {
                    // Remove matched players from the queue
                    queue.splice(j, 1);
                    queue.splice(i, 1);
                    return [player1, player2];
                }

                logger.info(`QueueHandler: Players ${player1.user.getId()} and ${player2.user.getId()} cannot match due to matchmaking rules`);
            }
        }

        return null;
    }

    // Check if any format has enough players for matchmaking
    public findReadyFormats(): IQueueFormatKey[] {
        const readyFormats: IQueueFormatKey[] = [];
        for (const [format, queue] of this.iterateQueues()) {
            if (queue.length >= 2) {
                readyFormats.push(format);
            }
        }
        return readyFormats;
    }


    private *iterateQueues(): IterableIterator<[IQueueFormatKey, QueuedPlayer[]]> {
        for (const [keyStr, queue] of this.queues.entries()) {
            yield [parseQueueKey(keyStr), queue];
        }
    }

    private queueKeyToString(key: IQueueFormatKey): string {
        return `(${key.matchmakingType} / ${key.LorcanaFormat} / ${key.gamesToWinMode})`;
    }

    private getQueueByFormat(key: IQueueFormatKey): QueuedPlayer[] | null {
        const keyStr = getQueueKey(key);
        const queue = this.queues.get(keyStr);
        Contract.assertNotNullLike(queue, `No queue found for ${this.queueKeyToString(key)}`);

        return queue;
    }

    public getQueueLengthFormats(): QueueLength[] {
        return Array.from(this.iterateQueues()).map(([formatKey, queue]) => ({
            format: formatKey,
            length: queue.length,
        }));
    }
}
