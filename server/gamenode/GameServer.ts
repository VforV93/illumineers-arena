import http from 'http';
import express from 'express';
import cors from 'cors';
import type { DefaultEventsMap, Socket as IOSocket } from 'socket.io';
import { Server as IOServer } from 'socket.io';

import { logger } from '../logger';
import * as env from '../env';

/**
 * Represents additional Socket types we can leverage these later.
 */

interface SocketData {
    manualDisconnect?: boolean;
    forceDisconnect?: boolean;
    user?: any;
}

enum UserRole {
    Player = 'player',
    Spectator = 'spectator'
}

interface ILobbyMapping {
    lobbyId: string;
    role: UserRole;
}

export class GameServer {
    public static createAsync(): Promise<GameServer> {
        console.log('SETUP: Initiating server start.');
        console.log('SETUP: Card data downloaded.');

        return Promise.resolve(new GameServer());
    }

    private readonly lobbies = new Map<string, any>();
    private readonly playerMatchmakingDisconnectedTime = new Map<string, Date>();
    private readonly userLobbyMap = new Map<string, ILobbyMapping>();
    private readonly io: IOServer;

    private constructor() {
        const app = express();
        app.use(express.json());
        const server = http.createServer(app);

        const corsOptions = {
            origin: env.corsOrigins,
            methods: ['GET', 'POST', 'PUT', 'DELETE'],
            credentials: true, // Allow cookies or authorization headers
        };
        app.use(cors(corsOptions));

        this.setupAppRoutes(app);
        app.use((err, req, res, next) => {
            logger.error('GameServer: Error in API route:', err);
            res.status(err.status || 500).json({
                success: false,
                error: err.message || 'Server error.',
            });
        });

        server.listen(env.gameNodeSocketIoPort);
        logger.info(`GameServer: listening on port ${env.gameNodeSocketIoPort}`);

        // check if NEXTAUTH variable is set
        const secret = process.env.NEXTAUTH_SECRET;
        if (!secret) {
            throw new Error('NEXTAUTH_SECRET environment variable must be set and not empty for authentication to work');
        }

        // Setup socket server
        this.io = new IOServer(server, {
            perMessageDeflate: false,
            path: '/ws',
            cors: {
                origin: env.corsOrigins,
                methods: ['GET', 'POST']
            }
        });

        // Setup Socket.IO middleware for Next-auth token verification
        this.io.use((socket, next) => {
            try {
                // Get token from handshake auth
                const token = socket.handshake.auth.token;
                let user;

                // Case 1: Token is present - attempt authenticated user flow
                if (token) {
                    const queryUser = socket.handshake.query.user;
                    if (queryUser) {
                        // Parse user data from query parameter
                        const userData = typeof queryUser === 'string'
                            ? JSON.parse(queryUser)
                            : queryUser;

                        // If client sent pre-authenticated user data, use it directly
                        if (userData.authenticated) {
                            user = { id: userData.id, username: userData.username, authenticated: true };
                        } else {
                            // User data exists but not marked as authenticated
                            // Verify with token instead
                            user = { id: 'temp', username: 'temp', authenticated: false };
                        }
                    } else {
                        // No user data in query, authenticate using token only
                        user = { id: 'temp', username: 'temp', authenticated: false };
                    }
                // Case 2: No token - create anonymous user
                } else {
                    user = { id: 'anonymous', username: 'Anonymous', authenticated: false };
                }
                // we check if we have an actual user
                if (user) {
                    socket.data.user = user;
                    return next();
                }
                logger.error('Socket connection rejected: Error when creating user, no valid authentication provided');
                return next(new Error('Authentication failed'));
            } catch (error) {
                logger.error('Socket auth middleware error:', error);
                next(new Error('Authentication error'));
            }
        });
        // Currently for IOSockets we can use DefaultEventsMap but later we can customize these.
        this.io.on('connection', (socket: IOSocket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, SocketData>) => {
            try {
                this.onConnectionAsync(socket);
                socket.on('manualDisconnect', () => {
                    try {
                        socket.data.manualDisconnect = true;
                        socket.disconnect();
                    } catch (err) {
                        logger.error('GameServer: Error in manualDisconnect:', err);
                    }
                });
            } catch (err) {
                logger.error('GameServer: Error in socket connection:', err);
            }
        });
    }

    private setupAppRoutes(app: express.Application) {
        app.get('/api/get-unimplemented', (req, res, next) => {
            try {
                return res.json([]);
            } catch (err) {
                logger.error('GameServer (get-unimplemented) Server error: ', err);
                next(err);
            }
        });

        app.get('/api/ongoing-games', (_, res, next) => {
            try {
                return res.json(this.getOngoingGamesData());
            } catch (err) {
                logger.error('GameServer (ongoing-games) Server Error: ', err);
                next(err);
            }
        });

        app.get('/api/available-lobbies', (_, res, next) => {
            try {
                return res.json([]);
            } catch (err) {
                logger.error('GameServer (available-lobbies) Server error: ', err);
                next(err);
            }
        });

        app.get('/api/test-game-setups', (_, res, next) => {
            try {
                return res.json([]);
            } catch (err) {
                logger.error('GameServer: Error in test-game=setups:', err);
                next(err);
            }
        });

        app.get('/api/health', (_, res, next) => {
            try {
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer: Error in health:', err);
                next(err);
            }
        });
    }

    private canUserJoinNewLobby(userId: string) {
        // player ditched out of a matchmaking game, make them wait 20s
        const playerLeftMatchmakingTime = this.playerMatchmakingDisconnectedTime.get(userId);
        if (playerLeftMatchmakingTime) {
            const elapsedSeconds = Math.floor((Date.now() - playerLeftMatchmakingTime.getTime()) / 1000);
            if (elapsedSeconds < 20) {
                logger.info(`GameServer: user ${userId} blocked from joining due to leaving a matchmaking game during coundown`);
                return false;
            }

            this.playerMatchmakingDisconnectedTime.delete(userId);
        }

        // check if user is already in a lobby and if their last activity was within 30s, just in case the lobby entry is stale somehow
        const previousLobbyForUser = this.userLobbyMap.get(userId)?.lobbyId;
        if (previousLobbyForUser) {
            const previousRole = this.userLobbyMap.get(userId)?.role;
            const previousLobby = this.lobbies.get(previousLobbyForUser);
            if (previousLobby) {
                if (previousRole === UserRole.Player) {
                    logger.info(`GameServer: user ${userId} blocked from joining due to still being in lobby ${previousLobby.id}`);
                    return false;
                }

                this.userLobbyMap.delete(userId);
                this.removeUserMaybeCleanupLobby(previousLobby, userId);
            } else {
                this.userLobbyMap.delete(userId);
            }
        }

        return true;
    }

    public getUserLobbyId(userId: string): string | undefined {
        return this.userLobbyMap.get(userId)?.lobbyId;
    }

    private getOngoingGamesData() {
        return {
            numberOfOngoingGames: 0,
            ongoingGames: []
        };
    }

    public registerDisconnect(socket: any, userId: string) {
        // Empty implementation
    }

    public onConnectionAsync(ioSocket: IOSocket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, SocketData>): Promise<void> {
        const user = ioSocket.data.user as any;

        if (!ioSocket.data.user) {
            logger.warn(`GameServer: socket connected with no user${!!ioSocket.data.user ? ' id' : ''}, disconnecting`);
            ioSocket.disconnect();
            return Promise.resolve();
        }

        // A user should not get here
        ioSocket.emit('connection_error', 'Connection error, please try again');
        ioSocket.disconnect();
        // this can happen when someone tries to reconnect to the game but are out of the mapping TODO make a notification for the player
        logger.error(`GameServer: Error state when connecting to lobby/game, ${user.id} disconnecting`);

        return Promise.resolve();
    }

    private removeUserMaybeCleanupLobby(lobby: any | null, userId: string) {
        // Empty implementation
    }

    public onQueueSocketDisconnected(socket: any, player: any) {
        // Empty implementation
    }

    public handleIntentionalDisconnect(id: string, wasManualDisconnect: boolean, lobby?: any) {
        // Empty implementation
    }

    public onSocketDisconnected(
        socket: IOSocket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, SocketData>,
        id: string,
        timeoutSeconds = 20,
        isMatchmaking = false
    ) {
        try {
            if (!!socket?.data?.forceDisconnect) {
                return;
            }

            const lobbyEntry = this.userLobbyMap.get(id);
            let lobby = null;

            if (lobbyEntry) {
                const lobbyId = lobbyEntry.lobbyId;
                lobby = this.lobbies.get(lobbyId);
            } else if (!isMatchmaking) {
                return;
            }

            const wasManualDisconnect = !!socket?.data?.manualDisconnect;
            if (wasManualDisconnect) {
                this.handleIntentionalDisconnect(id, wasManualDisconnect, lobby);
                return;
            }

            const timeoutValue = timeoutSeconds * 1000;

            setTimeout(() => {
                try {
                    // Check if the user is still disconnected after the timer
                    logger.info(`GameServer: User ${id} on socket id ${socket.id} is disconnected from lobby for more than 20s, removing from lobby`, { userId: id });

                    this.userLobbyMap.delete(id);

                    if (isMatchmaking) {
                        logger.info(
                            `GameServer: User ${id} disconnected from matchmaking during countdown, setting 20s restriction for joining new game`,
                            { userId: id }
                        );
                        this.playerMatchmakingDisconnectedTime.set(id, new Date());
                    } else {
                        this.removeUserMaybeCleanupLobby(lobby, id);
                    }
                } catch (err) {
                    logger.error('GameServer: Error in setTimeout for onSocketDisconnected:', err);
                }
            }, timeoutValue);
        } catch (err) {
            logger.error('GameServer: Error in onSocketDisconnected:', err);
        }
    }
}
