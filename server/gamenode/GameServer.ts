import fs from 'fs';
import path from 'path';
import http from 'http';
import express from 'express';
import cors from 'cors';
import type { DefaultEventsMap, Socket as IOSocket } from 'socket.io';
import { Server as IOServer } from 'socket.io';
import { constants as zlibConstants } from 'zlib';

import { logger } from '../logger';
import * as Helpers from '../game/core/utils/Helpers';
import * as EnumHelpers from '../game/core/utils/EnumHelpers';

import { Lobby } from './Lobby';
import Socket from '../socket';
import type { AuthenticatedUser, User } from '../utils/user/User';
import * as env from '../env';
import type { Deck } from '../utils/deck/Deck';
import type { CardDataGetter } from '../utils/cardData/CardDataGetter';
import * as Contract from '../game/core/utils/Contract';
import { LocalFolderCardDataGetter } from '../utils/cardData/LocalFolderCardDataGetter';
import { DeckValidator } from '../utils/deck/DeckValidator';
import { GamesToWinMode, LorcanaGameFormat, MatchmakingType } from '../LorcanaGameFormat';
import { RANKED_ELIGIBLE_FORMATS } from '../Settings';
import { BotUser } from '../bot/BotUser';
import { BotSocket } from '../bot/BotSocket';
import { BotPlayer } from '../bot/BotPlayer';
import { botUsesPlayerSelectedDeck, getBotOpponents, resolveBotDeck } from '../bot/BotDeckProvider';
import type { IDecklistInternal, IInternalCardEntry } from '../utils/deck/DeckInterfaces';
import { authMiddleware, requireCardVariantHandler, requireModerator, requireRole } from '../middleware/AuthMiddleWare';
import { catalogCache } from '../cosmetics/CatalogCache';
import { catalogRarityPriceCache } from '../cosmetics/CatalogRarityPriceCache';
import type { ICatalogItem, ICatalogRarityPriceRow, Slot } from '../cosmetics/CatalogTypes';
import { catalogItemSchema, CatalogItemRarity, catalogRarityPriceUpsertBodySchema } from '../cosmetics/CatalogTypes';
import { inventoryService, InventoryEquipError, type InventoryEquipResult } from '../cosmetics/InventoryService';
import { equipRequestSchema, inventoryGrantSchema } from '../cosmetics/InventoryTypes';
import type { IInventoryItemContext } from '../cosmetics/InventoryTypes';
import { shopService } from '../cosmetics/ShopService';
import { ShopPurchaseError } from '../cosmetics/shopUtils';
import { purchaseRequestSchema, shopRotationSchema } from '../cosmetics/ShopTypes';
import type { IShopRotation } from '../cosmetics/ShopTypes';
import { pickerService } from '../cosmetics/PickerService';
import { UserFactory } from '../utils/user/UserFactory';
import { Role, RoleSource } from '../utils/RoleUtils';
import { getMongoDbServiceAsync } from '../services/MongoDBService';
import type { IGameSessionEntity } from '../services/MongoDBInterfaces';
import {
    handleKofiWebhook,
    handleLinkKofiEmail,
    validateKofiWebhookVerificationToken,
} from '../services/KofiWebhookService';
import type { IQueueFormatKey, IRankedLobbyUserSnapshot, QueuedPlayer } from './QueueHandler';
import { QueueHandler } from './QueueHandler';
import { usernameContainsProfanity } from '../utils/profanityFilter/ProfanityFilter';
import { DeckService } from '../utils/deck/DeckService';
import { VariantService } from '../utils/variantCardPreferences/VariantService';
import { Rarity, VariantCardEffect } from '../game/core/Constants';
import { DiscordDispatcher } from '../game/core/DiscordDispatcher';
import { areNewGamesBlocked, getMaintenanceLockInfo, getRuntimeSettings, loadRuntimeSettingsFromDb, updateRuntimeSettings } from '../runtimeSettings';
import { loadRankingConfigFromDb, reloadRankingConfigFromDb, getRankingConfig } from '../ranking/rankingConfig';
import { loadQueueEntryDataAsync } from '../ranking/RankingService';
import { getWalletAsync, getTixLedgerAsync } from '../wallet/WalletService';

/**
 * Represents additional Socket types we can leverage these later.
 */

interface SocketData {
    manualDisconnect?: boolean;
    forceDisconnect?: boolean;
    user?: User;
}

enum UserRole {
    Player = 'player',
    Spectator = 'spectator'
}

interface ILobbyMapping {
    lobbyId: string;
    role: UserRole;
}

const validateCatalogItemPayload = (body: unknown): ICatalogItem | string => {
    const parsed = catalogItemSchema.safeParse(body);
    if (!parsed.success) {
        return parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    }
    return parsed.data as unknown as ICatalogItem;
};

type NewGameStartBlockReasonCode = 'MAINTENANCE_LOCKED' | 'TOO_MANY_ONGOING_GAMES';

interface NewGameStartBlockReason {
    status: 403;
    title: string;
    message: string;
    code: NewGameStartBlockReasonCode;
    maintenance?: ReturnType<typeof getMaintenanceLockInfo>;
}

type MongoService = NonNullable<Awaited<ReturnType<typeof getMongoDbServiceAsync>>>;

interface IGameHistoryQuery {
    cursor?: string;
    limit: number;
    mode?: GamesToWinMode;
    setIds?: string[];
    matchmakingTypes?: MatchmakingType[];
    gameFormats?: LorcanaGameFormat[];
    startDate?: string;
    endDate?: string;
}

interface IGameStatsQuery {
    setIds?: string[];
    matchmakingTypes?: MatchmakingType[];
    gameFormats?: LorcanaGameFormat[];
    modes?: GamesToWinMode[];
    startDate?: string;
    endDate?: string;
}

function parseOptionalQueryString(value: unknown): string | undefined {
    if (typeof value !== 'string') {
        return undefined;
    }

    const trimmedValue = value.trim();
    return trimmedValue.length > 0 ? trimmedValue : undefined;
}

function parseCsvQueryParam<T extends string>(value: unknown): T[] | undefined {
    const rawValue = parseOptionalQueryString(value);
    if (!rawValue) {
        return undefined;
    }

    const entries = rawValue
        .split(',')
        .map((entry) => entry.trim())
        .filter((entry): entry is T => entry.length > 0);

    return entries.length > 0 ? entries : undefined;
}

function parseGameHistoryQuery(query: Record<string, unknown>): IGameHistoryQuery {
    const rawLimit = Number.parseInt(parseOptionalQueryString(query.limit) ?? '', 10);

    return {
        cursor: parseOptionalQueryString(query.cursor),
        limit: Number.isNaN(rawLimit) ? 20 : Math.min(Math.max(rawLimit, 1), 50),
        mode: parseOptionalQueryString(query.mode) as GamesToWinMode | undefined,
        setIds: parseCsvQueryParam(query.setIds),
        matchmakingTypes: parseCsvQueryParam<MatchmakingType>(query.matchmakingTypes),
        gameFormats: parseCsvQueryParam<LorcanaGameFormat>(query.gameFormats),
        startDate: parseOptionalQueryString(query.startDate),
        endDate: parseOptionalQueryString(query.endDate),
    };
}

function parseGameStatsQuery(query: Record<string, unknown>): IGameStatsQuery {
    return {
        setIds: parseCsvQueryParam(query.setIds),
        matchmakingTypes: parseCsvQueryParam<MatchmakingType>(query.matchmakingTypes),
        gameFormats: parseCsvQueryParam<LorcanaGameFormat>(query.gameFormats),
        modes: parseCsvQueryParam<GamesToWinMode>(query.modes),
        startDate: parseOptionalQueryString(query.startDate),
        endDate: parseOptionalQueryString(query.endDate),
    };
}

async function requireMongoService(res: express.Response): Promise<MongoService | null> {
    const mongoService = await getMongoDbServiceAsync();
    if (mongoService) {
        return mongoService;
    }

    res.status(503).json({ success: false, message: 'Database unavailable' });
    return null;
}

export class GameServer {
    public static async createAsync(): Promise<GameServer> {
        let cardDataGetter: CardDataGetter;
        let testGameBuilder: any = null;
        const folderRoot = path.resolve(__dirname, '../../test/json');

        console.log('SETUP: Initiating server start.');
        console.log('SETUP: Card data downloaded.');

        if (process.env.ENVIRONMENT === 'development') {
            testGameBuilder = this.getTestGameBuilder();

            cardDataGetter = await LocalFolderCardDataGetter.createAsync(folderRoot);
        } else {
            cardDataGetter = await LocalFolderCardDataGetter.createAsync(folderRoot); // TODO: implement and use the buildRemoveCardDataGetter
            // throw new Error('Remote card data getter not implemented yet');
            // cardDataGetter = await GameServer.buildRemoteCardDataGetter();
        }
        console.log('SETUP: Card data downloaded.');

        await loadRuntimeSettingsFromDb();

        const mongoServiceForConfig = await getMongoDbServiceAsync();
        if (mongoServiceForConfig) {
            await loadRankingConfigFromDb(mongoServiceForConfig);
            await catalogRarityPriceCache.refreshAsync();
            await catalogCache.refreshAsync();
        } else {
            logger.warn('GameServer: MongoDB not available during startup; ranking config will use defaults');
        }

        const gameServer = new GameServer(
            cardDataGetter,
            await DeckValidator.createAsync(cardDataGetter),
            testGameBuilder
        );

        // Rehydrate any in-progress games from persisted replay logs before opening
        // socket connections to clients. The io.use middleware below 503s incoming
        // connections until this finishes — that's the cross-deploy resume gate.
        await gameServer.rehydrateGamesAsync();
        gameServer.markRehydrationComplete();

        return gameServer;
    }

    private static getTestGameBuilder() {
        const testDirPath = path.resolve(__dirname, '../../test');
        const gameStateBuilderPath = path.resolve(__dirname, '../../test/helpers/GameStateBuilder.js');

        Contract.assertTrue(fs.existsSync(testDirPath), `Test data directory not found at ${testDirPath}, please run 'npm run get-cards'`);
        Contract.assertTrue(fs.existsSync(gameStateBuilderPath), `Test tools file not found at ${gameStateBuilderPath}`);

        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const gameStateBuilderClass = require(gameStateBuilderPath);
        return new gameStateBuilderClass();
    }

    private static readonly MATCHMAKING_DISCONNECT_COOLDOWN_SECONDS = 30;
    private static readonly MATCHMAKING_DECLINE_COOLDOWN_SECONDS = 45;

    private readonly lobbies = new Map<string, Lobby>();

    /**
     * False until `rehydrateGamesAsync` has finished replaying all persisted
     * sessions. While false, the io.use gate rejects incoming socket connections
     * with a 503 — preventing reconnecting clients from racing the rehydration
     * (and getting routed into an empty `userLobbyMap`).
     */
    private _rehydrationReady = false;
    // Seconds-based cooldowns that block a user from re-entering the queue too
    // quickly after either an unintentional matchmaking-phase drop or an
    // explicit decline. See `canUserJoinNewLobby` / `getDeclineCooldownRemainingSeconds`.
    private readonly playerMatchmakingDisconnectedTime = new Map<string, Date>();
    private readonly playerDeclinedMatchmakingTime = new Map<string, Date>();
    private readonly userLobbyMap = new Map<string, ILobbyMapping>();
    private readonly botPlayers = new Map<string, BotPlayer>();
    private readonly io: IOServer;
    private readonly cardDataGetter: CardDataGetter;
    private readonly deckValidator: DeckValidator;
    private readonly testGameBuilder?: any;
    private readonly queue: QueueHandler = new QueueHandler();
    private matchmakingTimer?: NodeJS.Timeout;
    private readonly userFactory: UserFactory = new UserFactory();
    public readonly deckService: DeckService = new DeckService();
    public readonly variantService: VariantService = new VariantService();
    private readonly discordDispatcher = new DiscordDispatcher();

    private constructor(
        cardDataGetter: CardDataGetter,
        deckValidator: DeckValidator,
        testGameBuilder?: any
    ) {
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
            perMessageDeflate: {
                level: zlibConstants.Z_BEST_SPEED
            },
            path: '/ws',
            cors: {
                origin: env.corsOrigins,
                methods: ['GET', 'POST']
            }
        });

        // Reconnect gate — block socket connections until rehydration finishes so
        // reconnecting clients don't get routed into an empty userLobbyMap.
        this.io.use((_socket, next) => {
            if (!this._rehydrationReady) {
                return next(new Error('Server warming up'));
            }
            return next();
        });

        // Setup Socket.IO middleware for Next-auth token verification
        this.io.use((socket, next) => {
            (async () => {
                try {
                    const token = socket.handshake.auth.token as string | undefined;
                    let user: User | null = null;

                    if (token) {
                        const queryUser = socket.handshake.query.user as unknown;
                        if (queryUser) {
                            const userData = typeof queryUser === 'string' ? JSON.parse(queryUser) : queryUser;
                            if (userData?.authenticated) {
                                // Create authenticated user instance using provided data + token verification
                                user = await this.userFactory.verifyTokenAndCreateAuthenticatedUser(token, userData);
                            } else {
                                user = await this.userFactory.createUserFromTokenAsync(token);
                            }
                        } else {
                            user = await this.userFactory.createUserFromTokenAsync(token);
                        }
                    }

                    if (user.isAuthenticatedUser()) {
                        socket.data.user = user;
                        return next();
                    }

                    logger.error('Socket connection rejected: Error when creating user, no valid authentication provided');
                    return next(new Error('Authentication failed'));
                } catch (error) {
                    logger.error('Socket auth middleware error:', error);
                    return next(new Error('Authentication error'));
                }
            })();
        });
        // Currently for IOSockets we can use DefaultEventsMap but later we can customize these.
        this.io.on('connection', async (socket: IOSocket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, SocketData>) => {
            try {
                await this.onConnectionAsync(socket);
                socket.on('manualDisconnect', () => {
                    try {
                        socket.data.manualDisconnect = true;
                        socket.disconnect();
                    } catch (err) {
                        logger.error('GameServer: Error in manualDisconnect:', err);
                    }
                });
                // RTT probe for the game client UI (ConnectionStatusBanner). Engine-level
                // heartbeats are not a substitute for an application-level ack round-trip.
                socket.on('clientLatencyPing', (cb: unknown) => {
                    if (typeof cb === 'function') {
                        (cb as () => void)();
                    }
                });
            } catch (err) {
                logger.error('GameServer: Error in socket connection:', err);
            }
        });

        this.cardDataGetter = cardDataGetter;
        this.testGameBuilder = testGameBuilder;
        this.deckValidator = deckValidator;
        // this.LorcanaStatsHandler = new SwuStatsHandler(this.userFactory);  TODO!!!

        // set up queue heartbeat every 500ms
        setInterval(() => this.queue.sendHeartbeat(), 500);
    }

    private setupAppRoutes(app: express.Application) {
        // Mock data matching StoredDeck shape expected by the client

        // --- Runtime settings (live, in-memory) ---
        app.get('/runtime-settings', authMiddleware('get-runtime-settings'), (_req, res) => {
            return res.status(200).json({
                success: true,
                settings: getRuntimeSettings(),
            });
        });


        app.post('/admin/runtime-settings', authMiddleware('admin-runtime-settings-update'), requireModerator(), async (req, res, next) => {
            try {
                const updated = await updateRuntimeSettings(req.body ?? {});
                return res.status(200).json({
                    success: true,
                    settings: updated,
                });
            } catch (err) {
                next(err);
            }
        });

        app.post('/admin/ranking-config/reload', authMiddleware('admin-ranking-config-reload'), requireModerator(), async (req, res, next) => {
            try {
                const mongoService = await getMongoDbServiceAsync();
                if (!mongoService) {
                    return res.status(503).json({ success: false, message: 'Database not available' });
                }
                await reloadRankingConfigFromDb(mongoService);
                const config = getRankingConfig();
                return res.json({ success: true, tierConfig: config });
            } catch (err) {
                logger.error('GameServer: Error reloading ranking config:', err);
                next(err);
            }
        });


        // ── Ko-fi webhook (no auth — verified via KOFI_VERIFICATION_TOKEN) ──
        //
        // This route is a thin wrapper around `handleKofiWebhook` (see
        // `server/services/KofiWebhookService.ts`). All branching — dedupe,
        // donation gating, cancellation grace period, role updates — lives in
        // the service so it can be unit-tested without Express or Mongo.
        //
        // Contract with Ko-fi:
        //   - Any non-200 response causes Ko-fi to retry the webhook. Unless the
        //     request is malformed (400) or the verification token is wrong (403),
        //     we ALWAYS respond 200 and acknowledge the event in the body.
        //     Failures are logged; retries are not used as an error-recovery
        //     mechanism, so the handler never bubbles to the global error middleware.
        app.post('/kofi/webhook', express.urlencoded({ extended: true }), async (req, res) => {
            try {
                logger.info('Ko-fi webhook received', {
                    contentType: req.headers['content-type'],
                    hasBody: !!req.body,
                    hasData: !!req.body?.data,
                });

                if (!req.body?.data) {
                    logger.warn('Ko-fi webhook: no data field in body', {
                        body: JSON.stringify(req.body).substring(0, 500),
                    });
                    return res.status(400).json({ error: 'Missing data field' });
                }

                const data = JSON.parse(req.body.data);

                const verificationResult = validateKofiWebhookVerificationToken(
                    data.verification_token,
                    env.KOFI_VERIFICATION_TOKEN
                );
                if (verificationResult.valid === false) {
                    logger[verificationResult.logLevel]('Ko-fi webhook rejected during verification', {
                        reason: verificationResult.error,
                        hasConfiguredToken:
                            typeof env.KOFI_VERIFICATION_TOKEN === 'string' &&
                            env.KOFI_VERIFICATION_TOKEN.trim().length > 0,
                        hasRequestToken:
                            typeof data.verification_token === 'string' &&
                            data.verification_token.trim().length > 0,
                    });
                    return res.status(verificationResult.statusCode).json({ error: verificationResult.error });
                }

                logger.info('Ko-fi webhook parsed', {
                    type: data.type,
                    kofiTransactionId: data.kofi_transaction_id,
                    email: data.email,
                    tierName: data.tier_name,
                    isSubscriptionPayment: data.is_subscription_payment,
                });

                const dbService = await getMongoDbServiceAsync();
                const result = await handleKofiWebhook(data, dbService);
                return res.status(200).json(result);
            } catch (err) {
                // Per the contract above: never bubble to the global error middleware.
                // Log loudly (we're swallowing Ko-fi retries, so this is the only signal)
                // and return 200 so Ko-fi doesn't pile up duplicates.
                logger.error('Ko-fi webhook error (acknowledged to prevent Ko-fi retry storm):', {
                    error: err instanceof Error ? { message: err.message, stack: err.stack } : String(err),
                });
                return res.status(200).json({ status: 'error_logged' });
            }
        });

        // --- Lorcana sets (static metadata) ---
        app.get('/lorcana-sets', authMiddleware('get-lorcana-sets'), async (_req, res, next) => {
            try {
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }
                const sets = await mongoService.getLorcanaSetsAsync();
                return res.status(200).json(sets);
            } catch (err) {
                next(err);
            }
        });

        // ── Ko-fi email linking ──
        // Thin wrapper around `handleLinkKofiEmail` (see
        // `server/services/KofiWebhookService.ts`). All logic — availability
        // check, BE-6 reset-on-re-link, BE-8 E11000-as-409, pending webhook
        // apply — lives in the service so it can be unit-tested directly.
        app.post('/link-kofi-email', authMiddleware('link-kofi-email'), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                const userId = (req as any).user.getId();
                const outcome = await handleLinkKofiEmail(req.body?.kofiEmail, userId, dbService);
                return res.status(outcome.statusCode).json(outcome.body);
            } catch (err) {
                next(err);
            }
        });


        app.get('/kofi-link-status', authMiddleware('kofi-link-status'), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                const userId = (req as any).user.getId();
                const profile = await dbService.getUserProfileAsync(userId);
                const kofiData = profile?.kofiData;

                return res.status(200).json({
                    linked: !!kofiData?.kofiEmail,
                    kofiEmail: kofiData?.kofiEmail || null,
                    tierName: kofiData?.tierName || null,
                    isActive: kofiData?.isActive || false,
                });
            } catch (err) {
                next(err);
            }
        });

        // --- Active game status ---
        app.get('/active-game', authMiddleware('active-game'), (req, res) => {
            const userId = (req as any).user.getId();
            const lobbyEntry = this.userLobbyMap.get(userId);
            const lobby = lobbyEntry ? this.lobbies.get(lobbyEntry.lobbyId) : null;
            // A finished match (Bo1 with a winner, or Bo3 with a decided set)
            // keeps the lobby alive for the end-game popup / rematch flow, but
            // it should not count as an active game for the "Continue Game"
            // indicator. Inter-game Bo3 transitions are NOT finished — the
            // just-finished game is still on the lobby with winnerNames set
            // until transitionToNextBo3Game clears it.
            const hasActiveGame =
                !!lobbyEntry &&
                lobbyEntry.role !== UserRole.Spectator &&
                !lobby?.isMatchFinished();
            return res.status(200).json({ hasActiveGame });
        });

        // --- Global Stats ---
        app.get('/global-stats/available-sets', authMiddleware(), async (_req, res, next) => {
            try {
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }
                const setIds = await mongoService.getAvailableSetStatsIdsAsync();
                return res.status(200).json({ success: true, setIds });
            } catch (err) {
                logger.error('GameServer (global-stats/available-sets) Server error: ', err);
                next(err);
            }
        });

        app.get('/global-stats/week-list', authMiddleware(), async (_req, res, next) => {
            try {
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }
                const weeks = await mongoService.getAllWeeklyGameStatsSummariesAsync();
                return res.status(200).json({ success: true, weeks });
            } catch (err) {
                logger.error('GameServer (global-stats/week-list) Server error: ', err);
                next(err);
            }
        });

        // ── Admin: set user role ──
        app.post('/admin/set-user-role', authMiddleware('admin-set-user-role'), requireModerator(), async (req, res, next) => {
            try {
                const { targetUserId, role, protect } = req.body;

                if (!targetUserId || !role) {
                    return res.status(400).json({ success: false, message: 'targetUserId and role are required' });
                }
                if (!Object.values(Role).includes(role)) {
                    return res.status(400).json({ success: false, message: 'Invalid role' });
                }

                const dbService = await getMongoDbServiceAsync();
                const targetUser = await dbService.getUserProfileAsync(targetUserId);
                if (!targetUser) {
                    return res.status(404).json({ success: false, message: 'User not found' });
                }

                const isProtected = protect === true;

                await dbService.updateUserProfileAsync(targetUserId, {
                    role,
                    roleSource: RoleSource.Admin,
                    roleProtected: isProtected,
                    roleUpdatedAt: new Date().toISOString(),
                });

                logger.info('Admin set user role', {
                    adminId: (req as any).user.getId(),
                    targetUserId,
                    newRole: role,
                    protected: isProtected,
                });

                return res.status(200).json({ success: true, role, protected: isProtected });
            } catch (err) {
                next(err);
            }
        });
        app.get('/global-stats/set/:setId', authMiddleware(), async (req, res, next) => {
            try {
                const { setId } = req.params;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }
                const stats = await mongoService.getSetGameStatsAsync(setId);
                return res.status(200).json({ success: true, stats });
            } catch (err) {
                logger.error('GameServer (global-stats/set/:setId) Server error: ', err);
                next(err);
            }
        });

        app.get('/global-stats/weekly/:weekId', authMiddleware(), async (req, res, next) => {
            try {
                const { weekId } = req.params;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }
                const stats = await mongoService.getWeeklyGameStatsAsync(weekId);
                return res.status(200).json({ success: true, stats });
            } catch (err) {
                logger.error('GameServer (global-stats/weekly/:weekId) Server error: ', err);
                next(err);
            }
        });


        app.get('/get-unimplemented', authMiddleware('get-unimplemented'), (req, res, next) => {
            try {
                return res.json(this.deckValidator.getUnimplementedCards());
            } catch (err) {
                logger.error('GameServer (get-unimplemented) Server error: ', err);
                next(err);
            }
        });


        app.get('/get-implemented', authMiddleware('get-implemented'), (req, res, next) => {
            try {
                return res.json(this.deckValidator.getImplementedCards());
            } catch (err) {
                logger.error('GameServer (get-implemented) Server error: ', err);
                next(err);
            }
        });

        // *** Start of User Object calls ***

        app.post('/get-user', authMiddleware('get-user'), async (req, res, next) => {
            try {
                // const { decks, preferences } = req.body;
                const user = req.user as User;
                console.log('GameServer (get-user): User:', user);
                // We try to sync the decks first
                // if (decks.length > 0) {
                //     try {
                //         await this.deckService.syncDecksAsync(user.getId(), decks);
                //     } catch (err) {
                //         logger.error(`GameServer (get-user): Error with syncing decks for User ${user.getId()}`, err);
                //         next(err);
                //     }
                // }
                // if (preferences) {
                //     try {
                //         user.setPreferences(await this.userFactory.updateUserPreferencesAsync(user.getId(), preferences));
                //     } catch (err) {
                //         logger.error(`GameServer (get-user): Error with syncing Preferences for User ${user.getId()}`, err);
                //     }
                // }

                let rankingSummary: Record<string, { tier: string | undefined; subTier: number | null | undefined; points: number | undefined; isMasterIllumineer: boolean | undefined; masterRank?: number; masterTotal?: number }> | null = null;
                try {
                    const mongoService = await getMongoDbServiceAsync();
                    if (mongoService) {
                        const rankingData = await mongoService.getPlayerRankingAsync(user.getId());
                        if (rankingData?.rankings) {
                            rankingSummary = {};
                            for (const [key, entry] of Object.entries(rankingData.rankings)) {
                                rankingSummary[key] = {
                                    tier: entry.tier,
                                    subTier: entry.subTier,
                                    points: entry.points,
                                    isMasterIllumineer: entry.isMasterIllumineer,
                                };
                            }

                            // Add Master Illumineer rank data
                            for (const [key, summary] of Object.entries(rankingSummary)) {
                                if (summary.isMasterIllumineer && rankingData.rankings[key]?.mmr?.rating != null) {
                                    try {
                                        const result = await mongoService.getMasterIllumineerRankAsync(
                                            key,
                                            rankingData.rankings[key].mmr.rating
                                        );
                                        if (result) {
                                            summary.masterRank = result.rank;
                                            summary.masterTotal = result.total;
                                        }
                                    } catch {
                                        // Non-critical
                                    }
                                }
                            }
                        }
                    }
                } catch (err) {
                    logger.error('GameServer (get-user): Error fetching ranking for user:', err);
                }

                return res.status(200).json({
                    success: true, user: {
                        id: user.getId(),
                        username: user.getUsername(),
                        showWelcomeMessage: user.getShowWelcomeMessage(),
                        preferences: user.getPreferences(),
                        createdAt: user.getCreatedAt(),
                        needsUsernameChange: user.needsUsernameChange(),
                        moderation: user.getModeration(),
                        role: user.getRole(),
                    },
                    ranking: rankingSummary,
                });
            } catch (err) {
                logger.error('GameServer (get-user) Server error:', err);
                next(err);
            }
        });

        app.get('/get-ranking', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user as User;
                const mongoService = await getMongoDbServiceAsync();

                if (!mongoService) {
                    return res.json({ success: true, ranking: null });
                }

                const ranking = await mongoService.getPlayerRankingAsync(user.getId());
                const rankings = ranking?.rankings ?? {};

                // For Master Illumineer entries, compute leaderboard rank
                const masterRanks: Record<string, { rank: number; total: number }> = {};
                for (const [key, entry] of Object.entries(rankings)) {
                    if (entry.isMasterIllumineer && entry.mmr?.rating != null) {
                        try {
                            const result = await mongoService.getMasterIllumineerRankAsync(key, entry.mmr.rating);
                            if (result) {
                                masterRanks[key] = result;
                            }
                        } catch {
                            // Non-critical, skip
                        }
                    }
                }

                // Strip hidden MMR field from every entry before returning to client
                const safeRankings: Record<string, object> = {};
                for (const [key, entry] of Object.entries(rankings)) {
                    const { mmr: _mmr, peakMmrRating: _peakMmr, ...safeEntry } = entry;
                    safeRankings[key] = safeEntry;
                }

                return res.json({ success: true, ranking: safeRankings, masterRanks, tierConfig: getRankingConfig() });
            } catch (err) {
                logger.error('GameServer: Error in get-ranking:', err);
                next(err);
            }
        });

        app.get('/get-wallet', authMiddleware('get-wallet'), async (req, res, next) => {
            try {
                const user = req.user as User;
                const mongoService = await getMongoDbServiceAsync();

                if (!mongoService) {
                    return res.json({ success: true, tixBalance: 0, recentTransactions: [] });
                }

                const wallet = await getWalletAsync(user.getId(), mongoService);
                const recentTransactions = await getTixLedgerAsync(user.getId(), mongoService, 20);

                return res.json({ success: true, tixBalance: wallet.tixBalance, recentTransactions });
            } catch (err) {
                logger.error('GameServer: Error in get-wallet:', err);
                next(err);
            }
        });

        app.post('/toggle-welcome-message', authMiddleware('toggle-welcome-message'), async (req, res, next) => {
            try {
                const user = req.user as User;

                const result = await this.userFactory.setWelcomeMessageStatus(user.getId());
                return res.status(200).json({
                    succeess: result,
                });
            } catch (err) {
                logger.error('GameServer (toggle-welcome-message) Server Error: ', err);
                next(err);
            }
        });

        app.get('/get-change-username-info', authMiddleware('get-change-username-info'), async (req, res, next) => {
            try {
                const user = req.user as User;

                const result = await this.userFactory.canChangeUsernameAsync(user.getId());
                return res.status(200).json({
                    succeess: true,
                    result: result,
                });
            } catch (err) {
                logger.error('GameServer (get-change-username-info) Server Error: ', err);
                next(err);
            }
        });

        app.post('/change-username', authMiddleware('change-username'), async (req, res, next) => {
            try {
                const { newUsername } = req.body;
                const user = req.user as User;

                // Validate the new username
                if (!newUsername || typeof newUsername !== 'string') {
                    logger.error(`GameServer (change-username): User ${user.getId()} submitted a invalid username ${newUsername}`);
                    return res.status(400).json({
                        success: false,
                        message: 'Username invalid'
                    });
                }

                // Check for profanity
                if (usernameContainsProfanity(newUsername)) {
                    logger.warn(`GameServer (change-username): User ${user.getId()} attempted to use a username containing profanity: ${newUsername}`);
                    return res.status(400).json({
                        success: false,
                        message: 'Username contains inappropriate words'
                    });
                }

                // Call the changeUsername method
                const result = await this.userFactory.changeUsernameAsync(user.getId(), newUsername);
                if (result.success) {
                    return res.status(200).json({
                        succeess: true,
                        message: 'Username successfully changed',
                        username: result.username
                    });
                }
                return res.status(403).json({
                    succeess: result.success,
                    message: result.message,
                });
            } catch (err) {
                logger.error('GameServer (change-username) Server Error: ', err);
                next(err);
            }
        });

        app.get('/catalog', authMiddleware('catalog'), async (req, res, next) => {
            try {
                if (!catalogCache.isLoaded()) {
                    await catalogCache.refreshAsync();
                }
                const slotParam = (req.query.slot as string | undefined) ?? undefined;
                const allowedSlots: Slot[] = ['avatar', 'cardback', 'title', 'banner', 'background', 'dice'];
                if (slotParam !== undefined && !allowedSlots.includes(slotParam as Slot)) {
                    return res.status(400).json({ success: false, message: `Unknown slot: ${slotParam}` });
                }
                const items = slotParam !== undefined
                    ? catalogCache.listBySlot(slotParam as Slot).filter((i) => i.enabled)
                    : allowedSlots.flatMap((s) => catalogCache.listBySlot(s).filter((i) => i.enabled));
                return res.status(200).json({ items });
            } catch (err) {
                logger.error('GameServer (/catalog) Server Error: ', err);
                next(err);
            }
        });

        app.get('/cosmetics/picker', authMiddleware('cosmetics/picker'), async (req, res, next) => {
            try {
                const user = req.user as User;
                const role = user.getRole();
                const slotParam = (req.query.slot as string | undefined) ?? undefined;
                const allowedSlots: Slot[] = ['avatar', 'cardback', 'title', 'banner', 'background', 'dice'];
                if (slotParam === undefined || !allowedSlots.includes(slotParam as Slot)) {
                    return res.status(400).json({ success: false, message: `slot query param required, one of: ${allowedSlots.join(', ')}` });
                }
                const rawSortEquipped = req.query.sortEquippedOwnedFirst;
                const sortEquippedFirstRaw = Array.isArray(rawSortEquipped) ? rawSortEquipped[0] : rawSortEquipped;
                const sortEquippedOwnedFirst =
                    typeof sortEquippedFirstRaw === 'string' && sortEquippedFirstRaw.toLowerCase() === 'true';
                const view = await pickerService.getSlotViewAsync(
                    user.getId(),
                    role,
                    slotParam as Slot,
                    sortEquippedOwnedFirst ? { sortEquippedOwnedFirst: true } : undefined
                );
                return res.status(200).json(view);
            } catch (err) {
                logger.error('GameServer (cosmetics/picker) Server Error: ', err);
                next(err);
            }
        });

        // Admin asset management — gated to SuperMod so non-engineers can manage
        // the catalog without redeploys. Each mutation refreshes the in-memory
        // cache so changes are visible to the gating logic immediately.
        // Reloads the in-memory catalog from MongoDB (no code-defined defaults).
        app.post('/admin/catalog/refresh', authMiddleware('admin/catalog/refresh'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                await catalogRarityPriceCache.refreshAsync();
                await catalogCache.refreshAsync();
                const count = catalogCache.getItemCount();
                const rarityPriceCount = catalogRarityPriceCache.listRowsFromCache().length;
                return res.status(200).json({ success: true, count, rarityPriceCount });
            } catch (err) {
                logger.error('GameServer (admin/catalog/refresh) Server Error: ', err);
                next(err);
            }
        });

        app.get('/admin/catalog/rarity-prices', authMiddleware('admin/catalog/rarity-prices'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const rows = await dbService.listCatalogRarityPricesAsync();
                return res.status(200).json({ rows });
            } catch (err) {
                logger.error('GameServer (admin/catalog/rarity-prices GET) Server Error: ', err);
                next(err);
            }
        });

        app.put('/admin/catalog/rarity-prices/:rarity', authMiddleware('admin/catalog/rarity-prices'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const rarityParam = req.params.rarity;
                if (!Object.values(CatalogItemRarity).includes(rarityParam as CatalogItemRarity)) {
                    return res.status(400).json({ success: false, message: `Unknown rarity: ${rarityParam}` });
                }
                const rarity = rarityParam as CatalogItemRarity;
                const parsed = catalogRarityPriceUpsertBodySchema.safeParse(req.body);
                if (!parsed.success) {
                    const message = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                    return res.status(400).json({ success: false, message });
                }
                const row: ICatalogRarityPriceRow = { rarity, priceTix: parsed.data.priceTix };
                await dbService.upsertCatalogRarityPriceAsync(row);
                await catalogRarityPriceCache.refreshAsync();
                return res.status(200).json({ success: true, row });
            } catch (err) {
                logger.error('GameServer (admin/catalog/rarity-prices PUT) Server Error: ', err);
                next(err);
            }
        });

        app.post('/admin/catalog/rarity-prices/refresh', authMiddleware('admin/catalog/rarity-prices/refresh'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                await catalogRarityPriceCache.refreshAsync();
                const rarityPriceCount = catalogRarityPriceCache.listRowsFromCache().length;
                return res.status(200).json({ success: true, rarityPriceCount });
            } catch (err) {
                logger.error('GameServer (admin/catalog/rarity-prices/refresh) Server Error: ', err);
                next(err);
            }
        });

        app.post('/admin/catalog', authMiddleware('admin/catalog'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const parsed = validateCatalogItemPayload(req.body);
                if (typeof parsed === 'string') {
                    return res.status(400).json({ success: false, message: parsed });
                }
                const existing = await dbService.getCatalogItemByKeyAsync(parsed.key);
                if (existing) {
                    return res.status(409).json({ success: false, message: 'Catalog key already exists — use PUT to update' });
                }
                await dbService.upsertCatalogItemAsync(parsed);
                await catalogCache.refreshAsync();
                return res.status(201).json({ success: true, asset: parsed });
            } catch (err) {
                logger.error('GameServer (admin/catalog POST) Server Error: ', err);
                next(err);
            }
        });

        app.put('/admin/catalog/:key', authMiddleware('admin/catalog'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const key = req.params.key;
                const existing = await dbService.getCatalogItemByKeyAsync(key);
                if (!existing) {
                    return res.status(404).json({ success: false, message: 'Asset not found' });
                }
                const merged = { ...existing, ...(req.body as Partial<ICatalogItem>), key };
                const parsed = validateCatalogItemPayload(merged);
                if (typeof parsed === 'string') {
                    return res.status(400).json({ success: false, message: parsed });
                }
                await dbService.upsertCatalogItemAsync(parsed);
                await catalogCache.refreshAsync();
                return res.status(200).json({ success: true, asset: parsed });
            } catch (err) {
                logger.error('GameServer (admin/catalog PUT) Server Error: ', err);
                next(err);
            }
        });

        app.delete('/admin/catalog/:key', authMiddleware('admin/catalog'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const removed = await dbService.deleteCatalogItemAsync(req.params.key);
                if (!removed) {
                    return res.status(404).json({ success: false, message: 'Asset not found' });
                }
                await catalogCache.refreshAsync();
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer (admin/catalog DELETE) Server Error: ', err);
                next(err);
            }
        });

        // --- Inventory routes (PR4b) ---

        app.get('/inventory', authMiddleware('inventory'), async (req, res, next) => {
            try {
                const user = req.user as User;
                const role = user.getRole();
                const inventory = await inventoryService.listAsync(user.getId(), role);
                return res.status(200).json(inventory);
            } catch (err) {
                logger.error('GameServer (/inventory) Server Error: ', err);
                next(err);
            }
        });

        app.post('/inventory/equip', authMiddleware('inventory/equip'), async (req, res, next) => {
            try {
                const user = req.user as User;
                const role = user.getRole();
                const parsed = equipRequestSchema.safeParse(req.body);
                if (!parsed.success) {
                    const message = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                    return res.status(400).json({ success: false, message });
                }
                let equipResult: InventoryEquipResult | undefined;
                try {
                    equipResult = await inventoryService.equipAsync({ id: user.getId(), role }, parsed.data.slot, parsed.data.itemKey);
                } catch (err) {
                    if (err instanceof InventoryEquipError) {
                        let status = 400;
                        if (err.code === 'NOT_OWNED' || err.code === 'ROLE_LOCKED') {
                            status = 403;
                        } else if (err.code === 'CATALOG_MISSING') {
                            status = 404;
                        }
                        return res.status(status).json({ success: false, code: err.code, message: err.message });
                    }
                    throw err;
                }
                // Update in-memory User so getPreferences() reflects the new choice immediately.
                if (parsed.data.slot === 'dice' && equipResult?.dice !== undefined) {
                    (user as AuthenticatedUser).setPreferenceField('dice', equipResult.dice);
                } else if (equipResult?.storageKey !== undefined) {
                    (user as AuthenticatedUser).setPreferenceField(parsed.data.slot, equipResult.storageKey);
                }
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer (/inventory/equip) Server Error: ', err);
                next(err);
            }
        });

        app.post('/admin/inventory/grant', authMiddleware('admin/inventory/grant'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const parsed = inventoryGrantSchema.safeParse(req.body);
                if (!parsed.success) {
                    const message = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                    return res.status(400).json({ success: false, message });
                }
                const result = await inventoryService.grantAsync({
                    userId: parsed.data.userId,
                    itemKey: parsed.data.itemKey,
                    source: parsed.data.source,
                    context: parsed.data.context as IInventoryItemContext,
                    dedupKey: parsed.data.dedupKey,
                });
                return res.status(200).json({ success: true, granted: result !== null, item: result });
            } catch (err) {
                logger.error('GameServer (admin/inventory/grant) Server Error: ', err);
                next(err);
            }
        });


        // --- Shop / Prize Wall routes (PR6) ---

        app.get('/prize-wall/rotation', authMiddleware('prize-wall/rotation'), async (req, res, next) => {
            try {
                const user = req.user as User;
                const view = await shopService.getActiveRotationViewAsync(user.getId());
                if (!view) {
                    return res.status(404).json({ success: false, message: 'No active rotation' });
                }
                return res.status(200).json(view);
            } catch (err) {
                logger.error('GameServer (prize-wall/rotation) Server Error: ', err);
                next(err);
            }
        });

        app.post('/prize-wall/purchase', authMiddleware('prize-wall/purchase'), async (req, res, next) => {
            try {
                const user = req.user as User;
                const parsed = purchaseRequestSchema.safeParse(req.body);
                if (!parsed.success) {
                    const message = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                    return res.status(400).json({ success: false, message });
                }
                let purchase;
                try {
                    purchase = await shopService.purchaseAsync(
                        user.getId(),
                        parsed.data.itemKey,
                        parsed.data.expectedPriceTix,
                        parsed.data.rotationVersion
                    );
                } catch (err) {
                    if (err instanceof ShopPurchaseError) {
                        let status = 400;
                        if (err.code === 'INSUFFICIENT_BALANCE' || err.code === 'PER_USER_LIMIT_REACHED' || err.code === 'TOTAL_LIMIT_REACHED') {
                            status = 409;
                        } else if (err.code === 'NO_ACTIVE_ROTATION' || err.code === 'ITEM_NOT_IN_ROTATION') {
                            status = 404;
                        }
                        return res.status(status).json({ success: false, code: err.code, message: err.message });
                    }
                    throw err;
                }
                if (purchase === null) {
                    // Idempotent retry — caller already owns the item.
                    return res.status(200).json({ success: true, idempotent: true });
                }
                return res.status(200).json({ success: true, purchase });
            } catch (err) {
                logger.error('GameServer (prize-wall/purchase) Server Error: ', err);
                next(err);
            }
        });

        app.get('/admin/prize-wall/rotations', authMiddleware('admin/prize-wall/rotations'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const rotations = await dbService.listShopRotationsAsync();
                return res.status(200).json({ rotations });
            } catch (err) {
                logger.error('GameServer (admin/prize-wall/rotations GET) Server Error: ', err);
                next(err);
            }
        });

        app.post('/admin/prize-wall/rotations', authMiddleware('admin/prize-wall/rotations'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const parsed = shopRotationSchema.safeParse(req.body);
                if (!parsed.success) {
                    const message = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                    return res.status(400).json({ success: false, message });
                }
                const existing = await dbService.getShopRotationByIdAsync(parsed.data.rotationId, parsed.data.version);
                if (existing) {
                    return res.status(409).json({ success: false, message: 'Rotation already exists; use PUT to update' });
                }
                const rotation = parsed.data as unknown as IShopRotation;
                await dbService.upsertShopRotationAsync(rotation);
                return res.status(201).json({ success: true, rotation });
            } catch (err) {
                logger.error('GameServer (admin/prize-wall/rotations POST) Server Error: ', err);
                next(err);
            }
        });

        app.put('/admin/prize-wall/rotations/:rotationId', authMiddleware('admin/prize-wall/rotations'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const rotationId = req.params.rotationId;
                const bodyVersion = (req.body as Partial<IShopRotation>).version;
                const existing = await dbService.getShopRotationByIdAsync(rotationId, bodyVersion);
                if (!existing) {
                    return res.status(404).json({ success: false, message: 'Rotation not found' });
                }
                const merged = { ...existing, ...(req.body as Partial<IShopRotation>), rotationId };
                const parsed = shopRotationSchema.safeParse(merged);
                if (!parsed.success) {
                    const message = parsed.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
                    return res.status(400).json({ success: false, message });
                }
                const rotation = parsed.data as unknown as IShopRotation;
                await dbService.upsertShopRotationAsync(rotation);
                return res.status(200).json({ success: true, rotation });
            } catch (err) {
                logger.error('GameServer (admin/prize-wall/rotations PUT) Server Error: ', err);
                next(err);
            }
        });

        app.delete('/admin/prize-wall/rotations/:rotationId', authMiddleware('admin/prize-wall/rotations'), requireRole(Role.SuperMod), async (req, res, next) => {
            try {
                const dbService = await getMongoDbServiceAsync();
                if (!dbService) {
                    return res.status(503).json({ success: false, message: 'Database unavailable' });
                }
                const removed = await dbService.deleteShopRotationAsync(req.params.rotationId);
                if (!removed) {
                    return res.status(404).json({ success: false, message: 'Rotation not found' });
                }
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer (admin/prize-wall/rotations DELETE) Server Error: ', err);
                next(err);
            }
        });

        app.get('/get-card-map', authMiddleware(), (req, res, next) => {
            try {
                return res.json(Array.from(this.cardDataGetter.cardMap.values()));
            } catch (err) {
                logger.error('GameServer (get-unimplemented) Server error: ', err);
                next(err);
            }
        });

        app.get('/get-card-variant-map', authMiddleware(),
            (req, res, next) => {
                try {
                    return res.json(this.cardDataGetter.getAllVariantsMappings());
                } catch (err) {
                    logger.error('GameServer (get-card-variant-map) Server error: ', err);
                    next(err);
                }
            });

        app.post('/save-card-variant', authMiddleware(),
            requireCardVariantHandler(),
            async (req, res, next) => {
                try {
                    const { cardId, variantCardId, rarity, effect } = req.body;
                    const user = req.user as User;

                    // Validate request body
                    if (!cardId || !variantCardId || !rarity) {
                        logger.error(`GameServer (save-card-variants): User ${user.getId()} submitted invalid data - cardId: ${cardId}, variantCardId: ${variantCardId}, rarity: ${rarity}, effect: ${effect}`);
                        return res.status(400).json({
                            success: false,
                            message: 'cardId, variantCardId, and rarity are required'
                        });
                    }

                    const rarityLower = rarity.toLowerCase();
                    const validRarities = Object.values(Rarity);
                    if (!validRarities.includes(rarityLower as Rarity)) {
                        logger.error(`GameServer (save-card-variant): User ${user.getId()} submitted invalid rarity ${rarity}`);
                        return res.status(400).json({
                            success: false,
                            message: 'Invalid rarity'
                        });
                    }
                    const rarityEnum = rarityLower as Rarity;

                    let effectEnum: VariantCardEffect | undefined;
                    if (effect != null && effect !== '') {
                        try {
                            effectEnum = EnumHelpers.checkConvertToEnum(effect, VariantCardEffect)[0];
                        } catch {
                            logger.error(`GameServer (save-card-variant): User ${user.getId()} submitted invalid effect ${effect}`);
                            return res.status(400).json({
                                success: false,
                                message: 'Invalid effect'
                            });
                        }
                    }

                    // Save the card variant preference using VariantService
                    await this.variantService.saveVariantPreferenceAsync(user.getId(), cardId, variantCardId, rarityEnum, effectEnum);

                    return res.status(200).json({
                        success: true,
                        message: 'Card variant preference saved successfully',
                        cardId,
                        variantCardId,
                        rarity
                    });
                } catch (err) {
                    logger.error('GameServer (save-card-variant) Server error: ', err);
                    next(err);
                }
            });

        app.get('/get-user-variants-preferences', authMiddleware(),
            requireCardVariantHandler(),
            async (req, res, next) => {
                try {
                    const user = req.user as User;

                    // Get user's variant preferences using VariantService
                    const preferences = await this.variantService.getUserVariantPreferencesAsync(user.getId());

                    return res.status(200).json({
                        success: true,
                        preferences
                    });
                } catch (err) {
                    logger.error('GameServer (get-user-variants-preferences) Server error: ', err);
                    next(err);
                }
            });

        // user DECKS
        app.get('/get-decks', authMiddleware('get-decks'), async (req, res, next) => {
            try {
                const user = req.user as User;

                try {
                    const usersDecks = await this.deckService.getUserDecksAsync(user.getId(), user.getRole(), this.deckValidator);

                    // For each deck, compute unimplemented cards using the same logic as the single-deck endpoint
                    const decksWithUnimplemented = usersDecks.map((deck) => {
                        const decklist: IDecklistInternal = {
                            deck: deck.deckJSON as IInternalCardEntry[],
                            deckID: deck.deckID,
                        };

                        const unimplementedCards = this.deckValidator.getUnimplementedCardsInDeck(decklist);

                        return {
                            ...deck,
                            unimplementedCards,
                        };
                    });

                    return res.status(200).json(decksWithUnimplemented);
                } catch (err) {
                    logger.error(`GameServer (get-decks): Error in getting a users ${user.getId()} decks: `, err);
                    next(err);
                }
            } catch (err) {
                logger.error('GameServer (get-decks) Server error: ', err);
                next(err);
            }
        });

        // Add this to the setupAppRoutes method in GameServer.ts
        app.get('/get-deck/:deckId', authMiddleware(), async (req, res, next) => {
            try {
                const { deckId } = req.params;
                const user = req.user;

                if (!deckId) {
                    logger.error(`GameServer (get-deck/:deckId): User ${user.getId()} attempted to get deck with invalid deckId: ${deckId}`);
                    return res.status(400).json({
                        success: false,
                        message: 'Server error'
                    });
                }
                const deck = await this.deckService.getDeckByIdAsync(user.getId(), deckId);

                if (!deck) {
                    logger.error(`GameServer (get-deck/:deckId): User ${user.getId()} attempted to get deck that does not exist: ${deckId}`);
                    return res.status(404).json({
                        success: false,
                        message: 'Server error'
                    });
                }
                const decklist: IDecklistInternal = {
                    deck: deck.deckJSON as IInternalCardEntry[],
                    deckID: deck.deckID
                };

                return res.status(200).json({
                    success: true,
                    // deck: cleanDeck
                    deck: {
                        id: deck.deckID,
                        userId: user.getId(),
                        isDeleted: deck.isDeleted ?? false,
                        deck: {
                            name: deck.name,
                            favourite: deck.favourite || false,
                            isBuiltInDeck: deck.isBuiltInDeck || false,
                            deckJSON: deck.deckJSON,
                            source: deck.source,
                            gameFormats: deck.gameFormats,
                            ink_colors: deck.ink_colors
                        },
                        unimplementedCards: this.deckValidator.getUnimplementedCardsInDeck(decklist)
                    },
                });
            } catch (err) {
                logger.error('GameServer (get-deck/:deckId) Server error: ', err);
                next(err);
            }
        });

        app.get('/get-deck-stats/:deckId', authMiddleware(), async (req, res, next) => {
            try {
                const { deckId } = req.params;
                const user = req.user;

                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const stats = await mongoService.getDeckStatsAsync(deckId);

                if (!stats) {
                    return res.status(200).json({ success: true, stats: null });
                }

                if (stats.userId !== user.getId()) {
                    logger.error(`GameServer (get-deck-stats/:deckId): User ${user.getId()} attempted to access stats for deck ${deckId} owned by another user`);
                    return res.status(403).json({ success: false, message: 'Forbidden' });
                }

                return res.status(200).json({ success: true, stats });
            } catch (err) {
                logger.error('GameServer (get-deck-stats/:deckId) Server error: ', err);
                next(err);
            }
        });

        app.post('/get-deck-stats-batch', authMiddleware(), async (req, res, next) => {
            try {
                const { deckIds } = req.body;
                const user = req.user;

                if (!Array.isArray(deckIds) || deckIds.length < 1 || deckIds.length > 10 || !deckIds.every((id: unknown) => typeof id === 'string')) {
                    logger.error(`GameServer (get-deck-stats-batch): User ${user.getId()} provided invalid deckIds`);
                    return res.status(400).json({ success: false, message: 'deckIds must be an array of 1–10 string IDs' });
                }

                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const stats = await mongoService.getDeckStatsByIdsAsync(deckIds, user.getId());

                return res.status(200).json({ success: true, stats });
            } catch (err) {
                logger.error('GameServer (get-deck-stats-batch) Server error: ', err);
                next(err);
            }
        });

        app.get('/get-deck-stat-ids', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user;

                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const deckIds = await mongoService.getDeckStatIdsForUserAsync(user.getId());

                return res.status(200).json({ success: true, deckIds });
            } catch (err) {
                logger.error('GameServer (get-deck-stat-ids) Server error: ', err);
                next(err);
            }
        });

        app.get('/account/game-history', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const historyQuery = parseGameHistoryQuery(req.query as Record<string, unknown>);

                const games = await mongoService.getGameRecordsByUserAsync(user.getId(), {
                    cursor: historyQuery.cursor,
                    limit: historyQuery.limit,
                    gamesToWinMode: historyQuery.mode,
                    setIds: historyQuery.setIds,
                    matchmakingTypes: historyQuery.matchmakingTypes,
                    gameFormats: historyQuery.gameFormats,
                    startDate: historyQuery.startDate,
                    endDate: historyQuery.endDate,
                });

                let nextCursor: string | null = null;
                if (games.length > historyQuery.limit) {
                    games.pop();
                    const last = games[games.length - 1];
                    // Compound cursor: endedAt|gameId to avoid skipping records with same endedAt
                    nextCursor = `${last.endedAt}|${last.gameId}`;
                }

                return res.json({ success: true, games, nextCursor });
            } catch (err) {
                logger.error('GameServer (account/game-history) Server error: ', err);
                next(err);
            }
        });

        app.get('/account/game-history-filters', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const filters = await mongoService.getGameHistoryAvailableFiltersForUserAsync(user.getId());

                return res.json({ success: true, filters });
            } catch (err) {
                logger.error('GameServer (account/game-history-filters) Server error: ', err);
                next(err);
            }
        });

        app.get('/account/match-games/:matchId', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const { matchId } = req.params;
                const games = await mongoService.getGameRecordsByMatchIdAsync(matchId);

                if (games.length === 0) {
                    return res.status(404).json({ success: false, message: 'Match not found' });
                }

                // Verify the requesting user is a participant
                const isParticipant = games.some(
                    (g) => g.player1Id === user.getId() || g.player2Id === user.getId()
                );
                if (!isParticipant) {
                    return res.status(403).json({ success: false, message: 'Not a participant in this match' });
                }

                return res.json({ success: true, games });
            } catch (err) {
                logger.error('GameServer (account/match-games/:matchId) Server error: ', err);
                next(err);
            }
        });

        app.get('/account/game-log/:gameId', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const { gameId } = req.params;

                // Verify the requesting user is a participant
                const participants = await mongoService.getGameRecordParticipantsAsync(gameId);
                if (!participants) {
                    return res.status(404).json({ success: false, message: 'Game not found' });
                }
                if (participants.player1Id !== user.getId() && participants.player2Id !== user.getId()) {
                    return res.status(403).json({ success: false, message: 'Not a participant in this game' });
                }

                const log = await mongoService.getGameLogAsync(gameId);
                return res.json({ success: true, log: log ?? [] });
            } catch (err) {
                logger.error('GameServer (account/game-log/:gameId) Server error: ', err);
                next(err);
            }
        });

        app.get('/account/game-stats', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const statsQuery = parseGameStatsQuery(req.query as Record<string, unknown>);

                const stats = await mongoService.getGameStatsForUserAsync(user.getId(), {
                    gamesToWinModes: statsQuery.modes,
                    setIds: statsQuery.setIds,
                    matchmakingTypes: statsQuery.matchmakingTypes,
                    gameFormats: statsQuery.gameFormats,
                    startDate: statsQuery.startDate,
                    endDate: statsQuery.endDate,
                });

                return res.json({ success: true, stats });
            } catch (err) {
                logger.error('GameServer (account/game-stats) Server error: ', err);
                next(err);
            }
        });

        app.get('/account/match-stats', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user;
                const mongoService = await requireMongoService(res);
                if (!mongoService) {
                    return;
                }

                const statsQuery = parseGameStatsQuery(req.query as Record<string, unknown>);

                const stats = await mongoService.getMatchStatsForUserAsync(user.getId(), {
                    setIds: statsQuery.setIds,
                    matchmakingTypes: statsQuery.matchmakingTypes,
                    gameFormats: statsQuery.gameFormats,
                    startDate: statsQuery.startDate,
                    endDate: statsQuery.endDate,
                });

                return res.json({ success: true, stats });
            } catch (err) {
                logger.error('GameServer (account/match-stats) Server error: ', err);
                next(err);
            }
        });

        app.post('/save-deck', authMiddleware(), async (req, res, next) => {
            try {
                const { deck } = req.body;
                const user = req.user as User;
                // we save the deck
                const deckWithUserId = {
                    ...deck,
                    userId: user.getId()
                };
                const newDeck = await this.deckService.saveDeckAsync(deckWithUserId, user, this.deckValidator);
                return res.status(200).json({
                    success: true,
                    message: 'Deck saved successfully',
                    deck: newDeck
                });
            } catch (err) {
                logger.error('GameServer (save-deck) Server error: ', err);
                // Handle custom status codes
                if (err.statusCode) {
                    res.status(err.statusCode).json({
                        success: false,
                        message: err.message
                    });
                    return;
                }
                next(err);
            }
        });

        app.post('/edit-deck/:deckId', authMiddleware(), async (req, res, next) => {
            try {
                const { deckId } = req.params;
                const { name, deckJSON, contentDeckId } = req.body;
                const user = req.user as User;

                if (!deckId) {
                    logger.error(`GameServer (edit-deck): User ${user.getId()} attempted to edit deck with invalid deckId: ${deckId}`);
                    return res.status(400).json({
                        success: false,
                        message: 'Server error'
                    });
                }
                if (!name || typeof name !== 'string') {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid or missing deck name'
                    });
                }
                if (!deckJSON || !Array.isArray(deckJSON)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid or missing deck card list (deckJSON)'
                    });
                }
                if (typeof contentDeckId !== 'string' || !contentDeckId.trim()) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid or missing content deck id (computed from card list)'
                    });
                }

                const ink_colors = req.body.ink_colors as string[] | undefined;
                const newDeck = await this.deckService.editDeckAsync(
                    user.getId(),
                    deckId,
                    {
                        name,
                        deckJSON,
                        contentDeckId: contentDeckId.trim(),
                        ...(Array.isArray(ink_colors) && ink_colors.length > 0 ? { ink_colors } : {})
                    },
                    this.deckValidator
                );

                if (!newDeck) {
                    logger.error(`GameServer (edit-deck): Deck ${deckId} not found or already deleted for user ${user.getId()}`);
                    return res.status(404).json({
                        success: false,
                        message: 'Deck not found or already deleted'
                    });
                }

                return res.status(200).json({
                    success: true,
                    message: 'Deck updated successfully',
                    deck: newDeck
                });
            } catch (err) {
                logger.error('GameServer (edit-deck) Server error:', err);
                if (err.statusCode) {
                    res.status(err.statusCode).json({
                        success: false,
                        message: err.message
                    });
                    return;
                }
                next(err);
            }
        });

        app.post('/delete-decks', authMiddleware(), async (req, res, next) => {
            try {
                const { deckIds } = req.body;
                const user = req.user as User;

                if (!deckIds || !Array.isArray(deckIds) || deckIds.length === 0) {
                    logger.error(`GameServer (delete-decks): Error in delete-decks received empty array of deck ids ${deckIds} from user ${user.getId()}`);
                    return res.status(400).json({
                        success: false,
                        message: 'Server error'
                    });
                }

                // Soft delete the decks
                const removedDeckId: string[] = [];
                for (const deckId of deckIds) {
                    const deletedDeckId = await this.deckService.softDeleteDeckAsync(user.getId(), deckId);
                    removedDeckId.push(deletedDeckId);
                }
                return res.status(200).json({
                    success: true,
                    message: `Successfully deleted ${deckIds.length} decks`,
                    removedDeckId: removedDeckId
                });
            } catch (err) {
                logger.error('GameServer (delete-decks) Server error :', err);
                next(err);
            }
        });

        app.put('/toggle-deck-favorite/:deckId', authMiddleware(), async (req, res, next) => {
            try {
                const user = req.user as User;
                const { deckId } = req.params;
                const { isFavorite } = req.body;

                if (!deckId || isFavorite == null) {
                    return res.status(400).json({ success: false, message: 'Missing deckId or isFavorite' });
                }

                await this.deckService.toggleDeckFavoriteAsync(user.getId(), deckId, isFavorite);
                return res.status(200).json({ success: true, message: 'Deck favourite status updated' });
            } catch (err) {
                logger.error('GameServer (toggle-deck-favorite) Server error:', err);
                next(err);
            }
        });

        app.get('/ongoing-games', (_, res, next) => {
            try {
                const data = this.getOngoingGamesData();
                const queueLengths = this.queue.getQueueLengthFormats();
                return res.json({
                    ongoingGames: {
                        numberOfOngoingGames: data.numberOfOngoingGames,
                        numberOfOngoingBotGames: data.numberOfOngoingBotGames,
                        ongoingGames: data.ongoingGames,
                    },
                    queueLengths
                });
            } catch (err) {
                logger.error('GameServer (ongoing-games) Server Error: ', err);
                next(err);
            }
        });


        app.post('/spectate-game', authMiddleware('spectate-game'), (req, res, next) => {
            try {
                const { gameId } = req.body;
                const user = req.user as User;

                if (process.env.ENVIRONMENT !== 'development' && !user.isAuthenticatedUser()) {
                    logger.error(`GameServer (spectate-game): Anonymous user ${user.getId()} is attempting to spectate a game.`);
                    return res.status(401).json({ success: false, message: 'Authentication required to spectate game.' });
                }

                if (!this.canUserJoinNewLobby(user.getId())) {
                    logger.error(`GameServer (spectate-game): User ${user.getId()} attempted to spectate while in a game`);
                    return res.status(403).json({ success: false, message: 'User is already in a game' });
                }

                const lobby = this.lobbies.get(gameId);
                if (!lobby || !lobby.hasOngoingGame() || !lobby.spectationAllowed) {
                    logger.error(`GameServer (spectate-game): User ${user.getId()} attempted to spectate a game that does not exist or does not allow spectators`);
                    return res.status(404).json({ success: false, message: 'Game not found or does not allow spectators' });
                }

                this.userLobbyMap.set(user.getId(), { lobbyId: lobby.id, role: UserRole.Spectator });
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer (spectate-game) Server error: ', err);
                next(err);
            }
        });

        app.post('/create-lobby', authMiddleware(), async (req, res, next) => {
            try {
                const { deck, format, isPrivate, gamesToWinMode, lobbyName } = req.body;
                const user = req.user;

                if (this.rejectIfNewGamesBlocked(res)) {
                    return;
                }
                if (this.rejectIfOngoingGamesLimitReached(res, 'Creation not allowed')) {
                    return;
                }

                // Check if the user is already in a lobby
                if (!this.canUserJoinNewLobby(user.getId())) {
                    // TODO shouldn't return 403
                    logger.error(`GameServer (create-lobby): Error in create-lobby User ${user.getId()} attempted to create a different lobby while already being in a lobby`);
                    return res.status(403).json({
                        success: false,
                        title: 'Creation not allowed',
                        message: 'You left the previous Game/Lobby abruptly or are still in one. You can reconnect or wait up to 60s before starting a new Game/Lobby. Please use the Exit or Concede buttons in the UI and avoid using the back button or closing the browser to leave games.',
                        code: 'USER_ALREADY_IN_LOBBY'
                    });
                }
                await this.processDeckValidation(deck, format, res, () => {
                    this.createLobby(lobbyName, user, deck, format, gamesToWinMode, isPrivate);
                    res.status(200).json({ success: true });
                });
            } catch (err) {
                logger.error('GameServer (create-lobby) Server error:', err);
                next(err);
            }
        });

        app.post('/join-lobby', authMiddleware(), (req, res, next) => {
            try {
                const { lobbyId } = req.body;
                const user = req.user;

                if (this.rejectIfNewGamesBlocked(res)) {
                    return;
                }

                if (!this.canUserJoinNewLobby(user.getId())) {
                    logger.error(`GameServer (join-lobby): Error in join-lobby User ${user.getId()} attempted to join a different lobby while already being in a lobby`);
                    return res.status(403).json({
                        success: false,
                        title: 'Join not allowed',
                        message: 'You left the previous Game/Lobby abruptly or are still in one. You can reconnect or wait up to 60s before starting a new Game/Lobby. Please use the Exit or Concede buttons in the UI and avoid using the back button or closing the browser to leave games.',
                        code: 'USER_ALREADY_IN_LOBBY'
                    });
                }
                const lobby = this.lobbies.get(lobbyId);
                if (!lobby) {
                    logger.error(`GameServer (join-lobby): Error in join-lobby User ${user.getId()} attempted to join a lobby that doesn't exist`);
                    return res.status(404).json({ success: false, message: 'Lobby not found' });
                }

                if (lobby.isFilled()) {
                    return res.status(400).json({ success: false, message: 'Lobby is full' });
                }

                // Add the user to the lobby
                this.userLobbyMap.set(user.getId(), { lobbyId: lobby.id, role: UserRole.Player });
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer (join-lobby) Server error:', err);
                next(err);
            }
        });


        app.get('/health', (_, res, next) => {
            try {
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer: Error in health:', err);
                next(err);
            }
        });

        app.get('/test-game-setups', (_, res, next) => {
            try {
                const testSetupFilenames = this.getTestSetupGames();
                return res.json(testSetupFilenames);
            } catch (err) {
                logger.error('GameServer: Error in test-game=setups:', err);
                next(err);
            }
        });

        app.post('/start-test-game', async (req, res, next) => {
            const { filename } = req.body;
            try {
                if (this.rejectIfNewGamesBlocked(res)) {
                    return;
                }
                await this.startTestGame(filename);
                return res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer: Error in start-test=game:', err);
                next(err);
            }
        });

        app.post('/enter-queue', authMiddleware(), async (req, res, next) => {
            try {
                const { format, deck, gamesToWinMode: reqGamesToWinMode, matchmakingType: reqMatchmakingType } = req.body;
                const user = req.user;
                const gamesToWinMode = EnumHelpers.isEnumValue(reqGamesToWinMode, GamesToWinMode)
                    ? reqGamesToWinMode
                    : GamesToWinMode.BestOfOne;
                const matchmakingType = reqMatchmakingType === MatchmakingType.Ranked ? MatchmakingType.Ranked : MatchmakingType.Quick;

                if (this.rejectIfNewGamesBlocked(res)) {
                    return;
                }
                if (this.rejectIfOngoingGamesLimitReached(res, 'Matchmaking not allowed')) {
                    return;
                }

                const declineCooldown = this.getDeclineCooldownRemainingSeconds(user.getId());
                if (declineCooldown !== null) {
                    return res.status(403).json({
                        success: false,
                        title: 'Cooldown active',
                        message: `You declined a match. Wait ${declineCooldown}s before re-queuing.`,
                        code: 'DECLINE_COOLDOWN',
                        cooldownRemaining: declineCooldown,
                    });
                }

                // check if user is already in a lobby
                if (!this.canUserJoinNewLobby(user.getId())) {
                    logger.error(`GameServer (enter-queue): Error in enter-queue User ${user.getId()} attempted to join queue while being in a lobby`);
                    return res.status(403).json({
                        success: false,
                        title: 'Matchmaking not allowed',
                        message: 'You left the previous Game/Lobby abruptly or are still in one. You can reconnect or wait up to 60s before starting a new Game/Lobby. Please use the Exit or Concede buttons in the UI and avoid using the back button or closing the browser to leave games.',
                        code: 'USER_ALREADY_IN_LOBBY'
                    });
                }

                if (!EnumHelpers.isEnumValue(format, LorcanaGameFormat)) {
                    logger.error(`GameServer (enter-queue): Invalid game format parameter ${format}`);
                    return res.status(400).json({ success: false, message: `Invalid game format '${format}'` });
                }

                if (matchmakingType === MatchmakingType.Ranked && !RANKED_ELIGIBLE_FORMATS.includes(format)) {
                    logger.error(`GameServer (enter-queue): Format '${format}' is not eligible for ranked play`);
                    return res.status(400).json({ success: false, message: `Format '${format}' is not eligible for ranked play. Only Core and Infinity are currently a ranked format.` });
                }

                if (matchmakingType === MatchmakingType.Ranked && !getRankingConfig().isActive) {
                    logger.error('GameServer (enter-queue): Ranked play is currently disabled');
                    return res.status(403).json({ success: false, title: 'Ranked unavailable', message: 'Ranked play is currently disabled.' });
                }

                await this.processDeckValidation(deck, format, res, async () => {
                    const success = await this.enterQueue(format, gamesToWinMode, matchmakingType, user, deck);
                    if (!success) {
                        logger.error(`GameServer (enter-queue): Error in enter-queue User ${user.getId()} failed to enter queue`);
                        return res.status(500).json({ success: false, message: 'Failed to enter queue' });
                    }
                    res.status(200).json({ success: true });
                });
            } catch (err) {
                logger.error('GameServer (enter-queue) Server error: ', err);
                next(err);
            }
        });

        // Bot API routes
        app.get('/get-bot-opponents', authMiddleware(), (_req, res) => {
            res.json(getBotOpponents());
        });

        app.post('/create-bot-game', authMiddleware(), async (req, res, next) => {
            try {
                const { deck, botDeck, botOpponent } = req.body;
                const user = req.user;

                if (this.rejectIfNewGamesBlocked(res)) {
                    return;
                }
                if (this.rejectIfOngoingGamesLimitReached(res, 'Creation not allowed')) {
                    return;
                }
                if (!this.canUserJoinNewLobby(user.getId())) {
                    logger.error(`GameServer (create-bot-game): User ${user.getId()} attempted to create bot game while already in a lobby`);
                    return res.status(403).json({
                        success: false,
                        title: 'Creation not allowed',
                        message: 'You left the previous Game/Lobby abruptly or are still in one. You can reconnect or wait up to 60s before starting a new Game/Lobby. Please use the Exit or Concede buttons in the UI and avoid using the back button or closing the browser to leave games.',
                        code: 'USER_ALREADY_IN_LOBBY'
                    });
                }

                const format = LorcanaGameFormat.Infinity;
                const opponentName = botOpponent ?? 'Ursula';

                const allowedBots = getBotOpponents().map((o) => o.name);
                if (!allowedBots.includes(opponentName)) {
                    return res.status(400).json({
                        success: false,
                        title: 'Unknown bot opponent',
                        message: `"${opponentName}" is not an available Practice bot.`,
                    });
                }

                if (botUsesPlayerSelectedDeck(opponentName) && (!botDeck?.deck || botDeck.deck.length === 0)) {
                    return res.status(400).json({
                        success: false,
                        title: 'No Bot Deck Selected',
                        message: `Select a deck for ${opponentName} to play.`,
                    });
                }

                const playerDeckErrors = this.deckValidator.validateInternalDeck(deck, format);
                if (Object.keys(playerDeckErrors).length > 0) {
                    return res.status(400).json({ success: false, errors: playerDeckErrors });
                }

                if (botUsesPlayerSelectedDeck(opponentName)) {
                    const botDeckErrors = this.deckValidator.validateInternalDeck(botDeck, format);
                    if (Object.keys(botDeckErrors).length > 0) {
                        return res.status(400).json({ success: false, errors: botDeckErrors });
                    }
                }

                await this.createBotGame(user, deck, format, opponentName, botDeck);
                res.status(200).json({ success: true });
            } catch (err) {
                logger.error('GameServer (create-bot-game) Server error:', err);
                next(err);
            }
        });
    }

    private rejectIfNewGamesBlocked(res: express.Response): boolean {
        const reason = this.getMaintenanceBlockReason();
        if (!reason) {
            return false;
        }

        this.respondWithNewGameStartBlockReason(res, reason);
        return true;
    }

    public getNewGameStartBlockReason(forbiddenTitle: string): NewGameStartBlockReason | null {
        return this.getMaintenanceBlockReason() ?? this.getOngoingGamesLimitBlockReason(forbiddenTitle);
    }

    private getMaintenanceBlockReason(): NewGameStartBlockReason | null {
        if (!areNewGamesBlocked()) {
            return null;
        }

        const maintenance = getMaintenanceLockInfo();
        const message = 'Server maintenance in progress: new games are temporarily disabled';

        return {
            status: 403,
            title: 'Scheduled Maintenance',
            message,
            maintenance,
            code: 'MAINTENANCE_LOCKED',
        };
    }

    private getOngoingGamesLimitBlockReason(forbiddenTitle: string): NewGameStartBlockReason | null {
        const maxOngoingGames = getRuntimeSettings().maxOngoingGames;
        if (maxOngoingGames === -1) {
            return null;
        }

        const { numberOfOngoingGamesForCapacityLimit } = this.getOngoingGamesData();
        if (numberOfOngoingGamesForCapacityLimit < maxOngoingGames) {
            return null;
        }

        return {
            status: 403,
            title: forbiddenTitle,
            message: `Max ongoing games reached.

We’re thrilled to see you ready to jump in, but we’re at capacity right now.
Please try again in a bit and, thanks a lot for your patience.`,
            code: 'TOO_MANY_ONGOING_GAMES',
        };
    }

    private respondWithNewGameStartBlockReason(
        res: express.Response,
        reason: NewGameStartBlockReason
    ): void {
        const { status, ...payload } = reason;
        res.status(status).json({
            success: false,
            ...payload,
        });
    }

    private rejectIfOngoingGamesLimitReached(res: express.Response, title: string): boolean {
        const reason = this.getOngoingGamesLimitBlockReason(title);
        if (!reason) {
            return false;
        }

        this.respondWithNewGameStartBlockReason(res, reason);
        return true;
    }

    /**
     * Returns the remaining decline-cooldown in seconds if the user recently
     * declined a matched game, or null if no cooldown is active. Stale entries
     * are cleaned up on read. Callers decide how to surface the cooldown
     * (e.g. the /enter-queue handler returns a 403 with `cooldownRemaining`).
     */
    public getDeclineCooldownRemainingSeconds(userId: string): number | null {
        const declineTime = this.playerDeclinedMatchmakingTime.get(userId);
        if (!declineTime) {
            return null;
        }
        const elapsed = Math.floor((Date.now() - declineTime.getTime()) / 1000);
        const remaining = GameServer.MATCHMAKING_DECLINE_COOLDOWN_SECONDS - elapsed;
        if (remaining <= 0) {
            this.playerDeclinedMatchmakingTime.delete(userId);
            return null;
        }
        return remaining;
    }

    private canUserJoinNewLobby(userId: string) {
        // Player ditched out of a matchmaking game during countdown — make them wait.
        const playerLeftMatchmakingTime = this.playerMatchmakingDisconnectedTime.get(userId);
        if (playerLeftMatchmakingTime) {
            const elapsedSeconds = Math.floor((Date.now() - playerLeftMatchmakingTime.getTime()) / 1000);
            if (elapsedSeconds < GameServer.MATCHMAKING_DISCONNECT_COOLDOWN_SECONDS) {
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
                const userLastActivity = previousLobby.getLastActivityForUser(userId);

                // Bo1 with a winner, or Bo3 with a decided set — the match
                // is fully over and the lobby is only kept alive for the
                // rematch popup. Inter-game Bo3 transitions are NOT finished
                // (just-finished game still on lobby with winnerNames set),
                // so the 60s grace timer still applies there.
                const previousMatchFinished = previousLobby.isMatchFinished();
                if (previousRole === UserRole.Player && !previousMatchFinished) {
                    if (userLastActivity == null) {
                        return true;
                    }

                    const elapsedSeconds = Math.floor((Date.now() - userLastActivity.getTime()) / 1000);
                    if (elapsedSeconds < 60) {
                        logger.info(`GameServer: user ${userId} blocked from joining due to still being in lobby ${previousLobby.id}`);
                        return false;
                    }
                }

                this.userLobbyMap.delete(userId);
                this.removeUserMaybeCleanupLobby(previousLobby, userId);
            } else {
                this.userLobbyMap.delete(userId);
            }
        }

        if (this.queue.findPlayer(userId)) {
            this.queue.removePlayer(userId, 'User made an API call for creating / joining / queueing');
        }

        return true;
    }

    public getUserLobbyId(userId: string): string | undefined {
        return this.userLobbyMap.get(userId)?.lobbyId;
    }

    // method for validating the deck via API
    private async processDeckValidation(
        deck: IDecklistInternal,
        format: LorcanaGameFormat,
        res: express.Response,
        onValid: () => Promise<void> | void
    ): Promise<void> {
        const validationResults = this.deckValidator.validateInternalDeck(deck, format);  // TODO: support the LorcanaDbDeck
        if (Object.keys(validationResults).length > 0) {
            res.status(400).json({
                success: false,
                errors: validationResults,
            });
            return;
        }
        await onValid();
    }

    private getOngoingGamesData() {
        const ongoingGames = this.queue.getQueueLengthFormats().map(({ format }) => ({
            format,
            numberOfOngoingGames: 0,
            ongoingGames: [],
        }));
        const ongoingGamesByFormat = new Map(
            ongoingGames.map((entry) => [
                `${entry.format.matchmakingType}:${entry.format.LorcanaFormat}:${entry.format.gamesToWinMode}`,
                entry,
            ])
        );
        let numberOfOngoingGames = 0;
        let numberOfOngoingBotGames = 0;
        // Non-bot lobbies that still hold a `game` instance (including finished
        // games in the post-game cleanup window) count toward maxOngoingGames.
        // The public `numberOfOngoingGames` below excludes finished games.
        let numberOfOngoingGamesForCapacityLimit = 0;

        // Loop through all lobbies and check if they have an ongoing game
        // reverse the order of lobbies so newest games are first
        for (const lobby of Array.from(this.lobbies.values()).reverse()) {
            if (
                lobby.hasOngoingGame() &&
                lobby.matchmakingType !== MatchmakingType.Bot &&
                (lobby.matchmakingType === MatchmakingType.Private || lobby.getGamePreview())
            ) {
                numberOfOngoingGamesForCapacityLimit++;
            }

            // Finished games (winner declared, waiting on end-game popup) must
            // not inflate the public games-in-progress counter.
            if (lobby.isGameInProgress()) {
                if (lobby.matchmakingType === MatchmakingType.Bot) {
                    numberOfOngoingBotGames++;
                    continue;
                }

                // Private games count toward the server capacity limit but are
                // excluded from the public display list.
                if (lobby.matchmakingType === MatchmakingType.Private) {
                    numberOfOngoingGames++;
                    continue;
                }

                const gameState = lobby.getGamePreview();
                if (gameState) {
                    numberOfOngoingGames++;
                    const formatKey = `${lobby.matchmakingType}:${lobby.format}:${lobby.gamesToWinMode}`;
                    let formatEntry = ongoingGamesByFormat.get(formatKey);

                    if (!formatEntry) {
                        formatEntry = {
                            format: lobby.queueFormatKey,
                            numberOfOngoingGames: 0,
                            ongoingGames: [],
                        };
                        ongoingGamesByFormat.set(formatKey, formatEntry);
                        ongoingGames.push(formatEntry);
                    }

                    formatEntry.numberOfOngoingGames++;
                    formatEntry.ongoingGames.push(gameState);
                }
            }
        }

        return {
            numberOfOngoingGames,
            numberOfOngoingBotGames,
            numberOfOngoingGamesForCapacityLimit,
            ongoingGames
        };
    }

    /**
     * Creates a new lobby for the given user. If no user is provided and
     * the lobby is private, a default user is created.
     *
     * @param {string} lobbyName - The name of the lobby to create.
     * @param {User | string} user - The user creating the lobby. If string(id) is passed in for a private lobby, a default user is created with that id.
     * @param {Deck} deck - The deck used by this user.
     * @param {boolean} isPrivate - Whether or not this lobby is private.
     * @returns {string} The ID of the user who owns and created the newly created lobby.
     */
    private createLobby(
        lobbyName: string,
        user: User,
        deck: Deck,
        format: LorcanaGameFormat,
        gamesToWinMode: GamesToWinMode = GamesToWinMode.BestOfOne,
        isPrivate: boolean
    ) {
        if (!user) {
            throw new Error('User must be provided to create a lobby');
        }
        if (!isPrivate && typeof user === 'string') {
            throw new Error('User must be provided for public lobbies');
        }

        const lobby = new Lobby(
            lobbyName,
            isPrivate ? MatchmakingType.Private : MatchmakingType.Custom,
            format,
            gamesToWinMode,
            this.cardDataGetter,
            this.deckValidator,
            this,
            this.discordDispatcher,
            this.testGameBuilder
        );
        this.lobbies.set(lobby.id, lobby);
        lobby.createLobbyUser(user, deck);
        lobby.setLobbyOwner(user.getId());
        this.userLobbyMap.set(user.getId(), { lobbyId: lobby.id, role: UserRole.Player });
    }

    private async createBotGame(
        user: User,
        deck: any,
        format: LorcanaGameFormat,
        botOpponentName?: string,
        playerSelectedBotDeck?: IDecklistInternal
    ) {
        // Create bot user, socket, and player
        const botUser = new BotUser(botOpponentName ?? 'Ursula');
        // We pass a gameGetter so the bot can lazily resolve the game reference
        // (the game doesn't exist yet when the bot is created).
        // onAfterAction pushes game state to all players after the bot acts,
        // so follow-up prompts (e.g. ability menus after cardClicked) are delivered.
        let lobbyRef: Lobby | null = null;
        const botPlayerInstance = new BotPlayer(
            botUser.getId(),
            () => lobbyRef?.getGame(),
            () => {
                const g = lobbyRef?.getGame(); if (g) {
                    lobbyRef?.sendGameState(g);
                }
            }
        );
        const botSocket = new BotSocket(botUser, (state) => botPlayerInstance.onGameStateReceived(state));

        // Create lobby
        const lobby = new Lobby(
            'Bot Game',
            MatchmakingType.Bot,
            format,
            GamesToWinMode.BestOfOne,
            this.cardDataGetter,
            this.deckValidator,
            this,
            this.discordDispatcher,
            this.testGameBuilder
        );
        lobby.isBotGame = true;
        lobby.botUserId = botUser.getId();
        lobbyRef = lobby;

        this.lobbies.set(lobby.id, lobby);
        this.botPlayers.set(lobby.id, botPlayerInstance);

        // Add human player
        lobby.createLobbyUser(user, deck);
        lobby.setLobbyOwner(user.getId());
        this.userLobbyMap.set(user.getId(), { lobbyId: lobby.id, role: UserRole.Player });

        // Add bot player with its deck and socket
        const botDeck = resolveBotDeck(botOpponentName ?? 'Ursula', playerSelectedBotDeck);
        lobby.createLobbyUser(botUser, botDeck);
        await lobby.addLobbyUserAsync(botUser, botSocket);

        logger.info(`GameServer: created bot game, lobby ${lobby.id} for user ${user.getId()}`);
    }

    private async startTestGame(filename: string) {
        const lobby = new Lobby(
            'Test Game',
            MatchmakingType.Custom,
            LorcanaGameFormat.Infinity,
            GamesToWinMode.BestOfOne,
            this.cardDataGetter,
            this.deckValidator,
            this,
            this.discordDispatcher,
            this.testGameBuilder
        );
        this.lobbies.set(lobby.id, lobby);
        const order66 = await this.userFactory.getAuthenticatedUserByIdAsync('dev_exe66');
        const theWay = await this.userFactory.getAuthenticatedUserByIdAsync('dev_th3w4y');
        lobby.createLobbyUser(order66);
        lobby.createLobbyUser(theWay);
        this.userLobbyMap.set(order66.getId(), { lobbyId: lobby.id, role: UserRole.Player });
        this.userLobbyMap.set(theWay.getId(), { lobbyId: lobby.id, role: UserRole.Player });
        await lobby.startTestGameAsync(filename);
    }

    private getTestSetupGames() {
        const testGamesDirPath = path.resolve(__dirname, '../../../test/gameSetups');
        if (!fs.existsSync(testGamesDirPath)) {
            return [];
        }

        return fs.readdirSync(testGamesDirPath).filter((file) => {
            const filePath = path.join(testGamesDirPath, file);
            return fs.lstatSync(filePath).isFile();
        });
    }

    public registerDisconnect(socket: Socket, userId: string) {
        if (socket.eventContainsListener('disconnect')) {
            socket.removeEventsListeners(['disconnect']);
        }

        socket.registerEvent('disconnect', () => {
            this.onSocketDisconnected(socket.socket, userId);
        });
    }

    public async onConnectionAsync(ioSocket: IOSocket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, SocketData>): Promise<void> {
        const user = ioSocket.data.user as User;
        const requestedLobby = JSON.parse(Helpers.getSingleOrThrow(ioSocket.handshake.query.lobby));
        const isSpectator = ioSocket.handshake.query.spectator === 'true';

        if (!ioSocket.data.user) {
            logger.warn(`GameServer: socket connected with no user${!!ioSocket.data.user ? ' id' : ''}, disconnecting`);
            ioSocket.disconnect();
            return Promise.resolve();
        }

        const lobbyUserEntry = this.userLobbyMap.get(user.getId());

        // 0. If user is a spectator
        if (isSpectator) {
            if (process.env.ENVIRONMENT !== 'development' && !user.isAuthenticatedUser()) {
                logger.warn(`GameServer: anonymous user ${user.getId()} attempted to connect as spectator, disconnecting`);
                ioSocket.disconnect();
                return Promise.resolve();
            }
            if (!lobbyUserEntry || lobbyUserEntry.role !== UserRole.Spectator) {
                logger.warn(`GameServer: User ${user.getId()} attempted to connect as spectator but is not registered, disconnecting`);
                ioSocket.disconnect();
                return Promise.resolve();
            }
            const lobbyId = lobbyUserEntry.lobbyId;
            const lobby = this.lobbies.get(lobbyId);

            if (!lobby || !lobby.hasOngoingGame()) {
                logger.warn(`GameServer: No lobby or ongoing game for spectator ${user.getId()}, disconnecting`);
                this.userLobbyMap.delete(user.getId());
                ioSocket.disconnect();
                return Promise.resolve();
            }

            if (!lobby.spectationAllowed) {
                logger.warn(`GameServer: Spectation not allowed for lobby ${lobby.id}, disconnecting spectator ${user.getId()}`);
                this.userLobbyMap.delete(user.getId());
                ioSocket.disconnect();
                return Promise.resolve();
            }

            const socket = new Socket(ioSocket);
            this.registerDisconnect(socket, user.getId());
            lobby.addSpectator(user, socket);
            return Promise.resolve();
        }

        // 1. If user is already in a lobby
        if (lobbyUserEntry) {
            // we check the role if it is correct
            if (lobbyUserEntry.role !== UserRole.Player) {
                logger.warn(`GameServer: User ${user.getId()} tried to join lobby with ${lobbyUserEntry.role} instead of ${UserRole.Player}, disconnecting`);
                ioSocket.disconnect();
                return Promise.resolve();
            }
            const lobbyId = lobbyUserEntry.lobbyId;
            const lobby: Lobby = this.lobbies.get(lobbyId);

            if (!lobby) {
                this.userLobbyMap.delete(user.getId());
                logger.warn(`GameServer: Found no lobby for user ${user.getId()}, disconnecting`);
                ioSocket.emit('connection_error', 'Lobby does not exist');
                ioSocket.disconnect();
                return Promise.resolve();
            }

            // there can be a race condition where two users hit `join-lobby` at the same time, so we need to check if the lobby is filled already
            if (lobby.isFilled() && !lobby.hasPlayer(user.getId())) {
                logger.warn(`GameServer: Lobby is full for user ${user.getId()}, disconnecting`);
                ioSocket.emit('connection_error', 'Lobby is full');
                this.userLobbyMap.delete(user.getId());
                return;
            }

            // we get the user from the lobby since this way we can be sure it's the correct one.
            const socket = new Socket(ioSocket);

            try {
                await lobby.addLobbyUserAsync(user, socket);
            } catch (err) {
                this.userLobbyMap.delete(user.getId());
                ioSocket.emit('connection_error', 'Error connecting to lobby');
                ioSocket.disconnect();
                throw err;
            }

            socket.send('connectedUser', user.getId());

            // Auto-start bot games when the human player connects
            if (lobby.isBotGame && !lobby.hasOngoingGame()) {
                try {
                    await lobby.startBotGameAsync();
                    logger.info(`GameServer: bot game auto-started for lobby ${lobbyId}`);
                } catch (err) {
                    logger.error('GameServer: error auto-starting bot game', { error: err?.message, stack: err?.stack, lobbyId });
                }
                this.registerDisconnect(socket, user.getId());
                return Promise.resolve();
            }

            // If a user refreshes while they are matched with another player in the queue they lose the requeue listener
            // this is why we reinitialize the requeue listener
            if (lobby.matchmakingType === MatchmakingType.Quick || lobby.matchmakingType === MatchmakingType.Ranked) {
                if (!socket.eventContainsListener('requeue')) {
                    const lobbyUser = lobby.users.find((u) => u.id === user.getId());
                    socket.registerEvent('requeue', () => this.requeueUser(
                        socket,
                        lobby.queueFormatKey,
                        user,
                        lobbyUser?.deck?.originalDeckList,
                        lobbyUser?.rankedLobbySnapshot,
                        lobbyUser?.mmr,
                    ));
                }
            }

            this.registerDisconnect(socket, user.getId());
            return Promise.resolve();
        }

        // 2. If user connected to the lobby via a link.
        if (requestedLobby?.lobbyId) {
            const lobby = this.lobbies.get(requestedLobby.lobbyId);
            if (!lobby) {
                logger.warn(`GameServer: No lobby with this link for user ${user.getId()}, disconnecting`);
                ioSocket.disconnect();
                return Promise.resolve();
            }

            // check if the lobby is full
            if (lobby.isFilled() || lobby.hasOngoingGame()) {
                logger.warn(`GameServer: Requested lobby ${requestedLobby.lobbyId} is full or already in game, disconnecting user ${user.getId()}`);
                ioSocket.disconnect();
                return Promise.resolve();
            }

            const socket = new Socket(ioSocket);

            // check if user is already in a lobby
            if (!this.canUserJoinNewLobby(user.getId())) {
                logger.warn(`GameServer: User ${user.getId()} is already in a different lobby, disconnecting`);
                ioSocket.disconnect();
                return Promise.resolve();
            }

            await lobby.addLobbyUserAsync(user, socket);
            this.userLobbyMap.set(user.getId(), { lobbyId: lobby.id, role: UserRole.Player });
            this.registerDisconnect(socket, user.getId());
            return Promise.resolve();
        }

        // 3. if they are not in the lobby they could be in a queue
        const queueEntry = this.queue.findPlayer(user.getId());
        if (queueEntry) {
            const queuedPlayer = queueEntry.player;

            const socket = new Socket(ioSocket);

            // if there is an older socket, clean it up first
            if (queuedPlayer.socket && queuedPlayer.socket.id !== socket.id) {
                queuedPlayer.socket.removeEventsListeners(['disconnect']);
                queuedPlayer.socket.disconnect();
            }
            queuedPlayer.socket = socket;

            // handle queue-specific events and add lobby disconnect
            queuedPlayer.socket.registerEvent('disconnect', () => this.onQueueSocketDisconnected(socket, queueEntry.player));

            this.queue.connectPlayer(user.getId(), queuedPlayer.socket);

            return this.matchmakeAllQueuesAsync();
        }

        // A user should not get here — this happens when a socket reconnects (e.g. due to
        // auth token refresh) while the user is between states (not in queue/lobby). Silently
        // disconnect rather than emitting connection_error, which would show a disruptive alert
        // on the client even though the player's session is fine (e.g. after opponent declined).
        ioSocket.disconnect();
        logger.warn(`GameServer: Socket connected with no valid state for user ${user.getId()}, disconnecting silently`);

        return Promise.resolve();
    }

    /**
     * Put a user into the queue array. They always start with a null socket.
     * Loads the player's current MMR from the database for matchmaking.
     */
    private async enterQueue(format: LorcanaGameFormat, gamesToWinMode: GamesToWinMode, matchmakingType: MatchmakingType, user: User, deck: IDecklistInternal): Promise<boolean> {
        const formatKey: IQueueFormatKey = {
            matchmakingType,
            LorcanaFormat: format,
            gamesToWinMode
        };

        // Load the player's MMR and ranked snapshot for this queue
        const { mmr, rankedLobbySnapshot } = await loadQueueEntryDataAsync(user.getId(), matchmakingType, format, gamesToWinMode);

        this.queue.addPlayer(
            formatKey,
            {
                user,
                deck,
                socket: null,
                mmr,
                rankedLobbySnapshot,
            }
        );

        return true;
    }

    private async matchmakeAllQueuesAsync(): Promise<void> {
        // If there's a pending timer-based matchmaking task, clear it out
        if (this.matchmakingTimer) {
            clearTimeout(this.matchmakingTimer);
            this.matchmakingTimer = undefined;
        }

        const formatsWithMatches = this.queue.findReadyFormats();
        let needsTimedRetry = false;

        for (const format of formatsWithMatches) {
            // track exceptions to avoid getting stuck in a loop
            let exceptionCount = 0;

            while (true) {
                let matchedPlayers: [QueuedPlayer, QueuedPlayer];

                // try-catch here so that all matchmaking doesn't halt on a single failure
                try {
                    matchedPlayers = this.queue.getNextMatchPair(format);

                    if (!matchedPlayers) {
                        // If matchmaking failed to find a pair, flag that we need a timed retry
                        needsTimedRetry = true;
                        break;
                    }
                    await this.matchmakeQueuePlayersAsync(format, matchedPlayers);
                } catch (error) {
                    logger.error(
                        `GameServer: Error matchmaking players ${matchedPlayers?.map((p) => p?.user?.getId()).join(', ')} for queue ${format}`,
                        { error: { message: error.message, stack: error.stack } }
                    );
                    exceptionCount++;
                    if (exceptionCount > 10) {
                        logger.error(`GameServer: Too many exceptions in matchmaking for format ${format}, moving to next queue`);
                        break;
                    }
                }
            }
        }

        if (needsTimedRetry) {
            this.matchmakingTimer = setTimeout(() => {
                void this.matchmakeAllQueuesAsync().catch((error) => {
                    logger.error(
                        'GameServer: Error in scheduled matchmaking retry:',
                        { error: { message: error.message, stack: error.stack } }
                    );
                });
            }, QueueHandler.COOLDOWN_INTERVAL_SECONDS * 1000);
        }

        return Promise.resolve();
    }

    /**
     * Matchmake two users in a queue
     */
    private async matchmakeQueuePlayersAsync(format: IQueueFormatKey, [p1, p2]: [QueuedPlayer, QueuedPlayer]): Promise<void> {
        Contract.assertFalse(p1.user.getId() === p2.user.getId(), 'Cannot matchmake the same user');

        // Create a new Lobby
        const lobbyName = format.matchmakingType === MatchmakingType.Ranked ? 'Ranked Game' : 'Quick Game';
        const lobby = new Lobby(
            lobbyName,
            format.matchmakingType,
            format.LorcanaFormat,
            format.gamesToWinMode,
            this.cardDataGetter,
            this.deckValidator,
            this,
            this.discordDispatcher
        );

        this.lobbies.set(lobby.id, lobby);

        // Create the 2 lobby users
        lobby.createLobbyUser(p1.user, p1.deck);
        lobby.createLobbyUser(p2.user, p2.deck);

        // Attach ranked tier snapshot (only present for ranked queues)
        const u1 = lobby.users.find((u) => u.id === p1.user.getId());
        if (u1 && p1.rankedLobbySnapshot != null) {
            u1.rankedLobbySnapshot = p1.rankedLobbySnapshot;
        }
        const u2 = lobby.users.find((u) => u.id === p2.user.getId());
        if (u2 && p2.rankedLobbySnapshot != null) {
            u2.rankedLobbySnapshot = p2.rankedLobbySnapshot;
        }

        // Save user => lobby mapping
        this.userLobbyMap.set(p1.user.getId(), { lobbyId: lobby.id, role: UserRole.Player });
        this.userLobbyMap.set(p2.user.getId(), { lobbyId: lobby.id, role: UserRole.Player });

        // Attach their sockets to the lobby (if they exist)
        await this.setupQueueSocketAsync(p1, lobby, format);
        await this.setupQueueSocketAsync(p2, lobby, format);

        // this needs to be here since we only send start game via the LobbyOwner.
        lobby.setLobbyOwner(p1.user.getId());
        lobby.sendLobbyState();

        logger.info(`GameServer: Matched players ${p1.user.getId()} and ${p2.user.getId()} in lobby ${lobby.id}.`);

        return Promise.resolve();
    }

    private async setupQueueSocketAsync(player: QueuedPlayer, lobby: Lobby, format: IQueueFormatKey): Promise<void> {
        const socket = player?.socket;
        if (!socket) {
            return Promise.resolve();
        }

        await lobby.addLobbyUserAsync(player.user, socket, player.mmr);
        socket.registerEvent('disconnect', () => this.onQueueSocketDisconnected(socket.socket, player));
        if (!socket.eventContainsListener('requeue')) {
            socket.registerEvent('requeue', () => this.requeueUser(socket, format, player.user, player.deck, player.rankedLobbySnapshot, player.mmr));
        }

        return Promise.resolve();
    }

    /**
     * Requeues the user and removes them from the previous lobby. If the lobby is empty, it cleans it up.
     */
    public requeueUser(
        socket: Socket,
        format: IQueueFormatKey,
        user: User,
        deck: IDecklistInternal,
        rankedLobbySnapshot?: IRankedLobbyUserSnapshot,
        mmr?: number,
    ) {
        try {
            if (!deck) {
                logger.error(`GameServer: Cannot requeue user ${user.getId()} - no deck provided`);
                socket.send('connection_error', 'Unable to requeue: deck not found');
                return;
            }

            const userLobbyMapEntry = this.userLobbyMap.get(user.getId());
            if (userLobbyMapEntry) {
                const lobbyId = userLobbyMapEntry.lobbyId;
                this.userLobbyMap.delete(user.getId());

                const lobby = this.lobbies.get(lobbyId);
                this.removeUserMaybeCleanupLobby(lobby, user.getId());
            }

            // add user to queue
            this.queue.addPlayer(format, { user, deck, socket, rankedLobbySnapshot, mmr });

            void this.matchmakeAllQueuesAsync().catch((err) => {
                logger.error('GameServer: Error in requeueUser matchmaking:', err);
            });
        } catch (err) {
            logger.error('GameServer: Error in requeueUser:', err);
        }
    }

    /** Destroy and deregister the bot player attached to a lobby, if any. */
    private destroyBotPlayer(lobbyId: string): void {
        const bot = this.botPlayers.get(lobbyId);
        if (bot) {
            bot.destroy();
            this.botPlayers.delete(lobbyId);
        }
    }

    private removeUserMaybeCleanupLobby(lobby: Lobby | null, userId: string, wasPlayer = true) {
        lobby?.removeUser(userId);
        lobby?.removeSpectator(userId);
        if (!lobby) {
            return;
        }

        // Bot lobbies have no meaningful state once the human player leaves — the remaining
        // bot user keeps isEmpty() returning false, which would leave a zombie lobby indefinitely.
        // However, a spectator disconnecting from a bot game must NOT trigger this cleanup path,
        // as the human player's game is still ongoing.
        const shouldCleanUp = lobby.isEmpty() || (wasPlayer && lobby.matchmakingType === MatchmakingType.Bot);
        if (shouldCleanUp) {
            this.destroyBotPlayer(lobby.id);
            lobby.cleanLobby();
            this.lobbies.delete(lobby.id);
        }
    }

    public removeLobby(lobby: Lobby, errorMessage?: string) {
        this.lobbies.delete(lobby.id);
        this.destroyBotPlayer(lobby.id);

        for (const user of lobby.users) {
            this.userLobbyMap.delete(user.id);
            user.socket?.send('connection_error', errorMessage);
        }

        for (const spectator of lobby.spectators) {
            this.userLobbyMap.delete(spectator.id);
            spectator.socket?.send('connection_error', errorMessage);
        }

        lobby.cleanLobby();
    }


    /**
     * Fetches every persisted game session from Mongo and rehydrates the
     * corresponding lobbies by replaying their command logs against fresh Game
     * instances. Called once on boot, before clients are allowed to connect.
     *
     * Per-session failures are logged + skipped — one malformed log shouldn't
     * sink the whole rehydration. Sessions that successfully rehydrate are
     * registered into `lobbies` and `userLobbyMap` so reconnecting users find
     * their game via the existing `/active-game` lookup path.
     *
     * Empty in tests / fresh installs (no sessions in Mongo) — completes in ms.
     */
    public async rehydrateGamesAsync(): Promise<void> {
        const mongoService = await getMongoDbServiceAsync();
        if (!mongoService) {
            logger.warn('GameServer: MongoDB unavailable at rehydration; skipping');
            return;
        }

        let sessions: IGameSessionEntity[] = [];
        try {
            sessions = await mongoService.getAllGameSessionsAsync();
        } catch (error) {
            logger.error('GameServer: failed to fetch game sessions for rehydration', {
                error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error),
            });
            return;
        }

        if (sessions.length === 0) {
            logger.info('GameServer: no game sessions to rehydrate');
            return;
        }

        logger.info(`GameServer: rehydrating ${sessions.length} game session(s) from replay log`);

        let restored = 0;
        for (const session of sessions) {
            try {
                const lobby = new Lobby(
                    `Resumed Game ${session.gameId.substring(0, 6)}`,
                    session.matchmakingType,
                    session.gameFormat,
                    session.gamesToWinMode,
                    this.cardDataGetter,
                    this.deckValidator,
                    this,
                    this.discordDispatcher,
                    this.testGameBuilder
                );

                await lobby.replayFromSessionAsync(session);

                this.lobbies.set(lobby.id, lobby);
                for (const player of session.players) {
                    this.userLobbyMap.set(player.userId, { lobbyId: lobby.id, role: UserRole.Player });
                }
                restored++;
            } catch (error) {
                logger.error(`GameServer: failed to rehydrate game ${session.gameId}, skipping`, {
                    gameId: session.gameId,
                    lobbyId: session.lobbyId,
                    error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error),
                });
                // Drop the unreplayable session so it doesn't keep failing on the next boot.
                try {
                    await mongoService.deleteGameSessionAsync(session.gameId);
                } catch {
                    // Best effort.
                }
            }
        }

        logger.info(`GameServer: rehydration done — ${restored}/${sessions.length} restored`);
    }

    /**
     * Flips the rehydration gate so the io.use middleware starts accepting
     * client connections. Called from createAsync after rehydrateGamesAsync.
     */
    public markRehydrationComplete(): void {
        this._rehydrationReady = true;
    }

    public onQueueSocketDisconnected(socket: Socket, player: QueuedPlayer) {
        if (!socket?.socket || !player?.user) {
            return;
        }
        this.onSocketDisconnected(socket.socket, player.user.getId(), 3, true);
    }

    public handleIntentionalDisconnect(id: string, wasManualDisconnect: boolean, lobby?: Lobby) {
        this.queue.removePlayer(id, wasManualDisconnect ? 'Player disconnect' : 'Force disconnect');
        this.userLobbyMap.delete(id);

        const isMatchmakingDecline =
            (lobby?.matchmakingType === MatchmakingType.Quick || lobby?.matchmakingType === MatchmakingType.Ranked) && !lobby?.isGameOngoing;

        if (isMatchmakingDecline) {
            // Decline during match-found countdown: mark the lobby as canceled first
            // (so any in-flight countdown tick aborts before calling startGameAsync),
            // start the 15s cooldown for the decliner, then hand off to
            // handleMatchmakingDisconnect which requeues the remaining player and
            // cleans up the lobby (same flow used when a matched player drops unexpectedly).
            lobby.markMatchmakingCanceled();
            this.playerDeclinedMatchmakingTime.set(id, new Date());
            lobby.removeUser(id);
            lobby.handleMatchmakingDisconnect('declined');
        } else {
            this.removeUserMaybeCleanupLobby(lobby, id);
        }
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

            // If this was a spectator, clean up immediately — no reconnection window needed
            if (lobbyEntry?.role === UserRole.Spectator) {
                this.userLobbyMap.delete(id);
                this.removeUserMaybeCleanupLobby(lobby, id, false);
                return;
            }

            const wasManualDisconnect = !!socket?.data?.manualDisconnect;
            if (wasManualDisconnect) {
                this.handleIntentionalDisconnect(id, wasManualDisconnect, lobby);
                return;
            }

            lobby?.setUserDisconnected(id, socket.id);
            this.queue.disconnectPlayer(id, socket.id);

            if (isMatchmaking) {
                const timeoutValue = timeoutSeconds * 1000;

                setTimeout(() => {
                    try {
                        if (!this.queue.isConnected(id, socket.id)) {
                            this.queue.removePlayer(id, `Timeout disconnect on socket id ${socket.id}`);
                        }

                        if (lobby?.isDisconnected(id, socket.id)) {
                            logger.info(`GameServer: User ${id} on socket id ${socket.id} is disconnected from matchmaking lobby ${lobby.id} for more than ${timeoutSeconds}s`, { userId: id, lobbyId: lobby.id });

                            this.userLobbyMap.delete(id);

                            logger.info(
                                `GameServer: User ${id} disconnected from matchmaking during countdown for lobby ${lobby.id}, setting 20s restriction for joining new game`,
                                { userId: id, lobbyId: lobby.id }
                            );
                            this.playerMatchmakingDisconnectedTime.set(id, new Date());

                            lobby.markMatchmakingCanceled();
                            lobby.removeUser(id);
                            lobby.handleMatchmakingDisconnect('disconnected');
                        }
                    } catch (err) {
                        logger.error('GameServer: Error in setTimeout for onSocketDisconnected (matchmaking):', err);
                    }
                }, timeoutValue);
            } else if (
                lobby?.matchmakingType === MatchmakingType.Private ||
                lobby?.matchmakingType === MatchmakingType.Bot ||
                lobby?.matchmakingType === MatchmakingType.Custom
            ) {
                // Private / Bot / Custom: if the socket is still disconnected after 60s, remove the
                // player from the lobby. Lobby.removeUser ends an in-progress game for the opponent,
                // so these modes do not rely on long inactivity waits to clear abandoned matches.
                const timeoutValue = 60_000;

                setTimeout(() => {
                    try {
                        if (lobby?.isDisconnected(id, socket.id)) {
                            logger.info(
                                `GameServer: User ${id} on socket id ${socket.id} is disconnected from lobby ${lobby.id} for more than 60s, removing from lobby`,
                                { userId: id, lobbyId: lobby.id }
                            );
                            this.userLobbyMap.delete(id);
                            this.removeUserMaybeCleanupLobby(lobby, id);
                        }
                    } catch (err) {
                        logger.error('GameServer: Error in setTimeout for onSocketDisconnected (private):', err);
                    }
                }, timeoutValue);
            } else {
                // Quick matchmaking: in-match disconnect is handled via Lobby action timers + claim victory.
                logger.info(`GameServer: User ${id} disconnected from lobby ${lobby?.id ?? 'unknown'}, marked as disconnected for reconnection`, { userId: id });
            }
        } catch (err) {
            logger.error('GameServer: Error in onSocketDisconnected:', err);
        }
    }

    /**
     * Records matchmaking info (opponent and game end time) for future matchmaking.
     * Called when a lobby ends or a player leaves, to prevent immediate rematches.
     */
    public recordExpiringMatchmakingEntry(player1Id: string, player2Id: string, endTimestamp: number): void {
        this.queue.setPreviousMatchEntry(player1Id, player2Id, endTimestamp);
    }
}
