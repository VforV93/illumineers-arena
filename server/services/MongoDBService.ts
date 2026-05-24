import { MongoClient, type Db, type Filter, type Document, type UpdateFilter } from 'mongodb';
import { creditTixWithClientAsync } from '../wallet/WalletUtils';
import { logger } from '../logger';
import * as Contract from '../game/core/utils/Contract';
import type {
    IDeckDataEntity,
    IDeckStatsEntity,
    IDailyGameStatsEntity,
    IEmailWhitelistEntry,
    IUserProfileDataEntity,
    UserPreferences,
    IVariantCardPreferencesEntity,
    IServerSettingsEntity,
    IGameRecordEntity,
    IGameSessionEntity,
    IGameCommandLogEntry,
    IBo3SetEndResultEntity,
    ILorcanaSetEntity,
    ISetGameStatsEntity,
    IWeeklyGameStatsEntity,
    IPlayerRankingEntity,
    IRankingConfigEntity,
    ISeasonHistoryEntry,
    IPlayerRankSnapshot,
} from './MongoDBInterfaces';
import type { ITixLedgerEntry, IUserWalletEntity } from '../wallet/WalletTypes';
import type { ICatalogItem, ICatalogRarityPriceRow, Slot } from '../cosmetics/CatalogTypes';
import type {
    IInventoryGrant,
    IInventoryItem,
    IUserInventory,
} from '../cosmetics/InventoryTypes';
import { grantInventoryItemWithClientAsync } from '../cosmetics/grantUtils';
import type { IShopRotation, IShopPurchase } from '../cosmetics/ShopTypes';
import { purchaseItemWithClientAsync, type IPurchaseParams } from '../cosmetics/shopUtils';

import type { ISerializedMessage } from '../game/Interfaces';
import type { z } from 'zod';
import {
    iDeckDataEntitySchema,
    iDeckStatsEntitySchema,
    iDailyGameStatsEntitySchema,
    iEmailWhitelistEntrySchema,
    iUserProfileDataEntitySchema,
    iVariantCardPreferencesEntitySchema,
    iServerSettingsEntitySchema,
    iGameRecordEntitySchema,
    iPlayerRankingEntitySchema,
    iRankingConfigEntitySchema
} from './MongoDBInterfaceSchemas';
import { type Rarity, type VariantCardEffect } from '../game/core/Constants';
import type { Role } from '../utils/RoleUtils';
import { checkVariantCardsPermitted } from '../utils/RoleUtils';
import { LORCANA_SETS } from '../data/lorcanaSets';
import { GamesToWinMode, type LorcanaGameFormat, type MatchmakingType } from '../LorcanaGameFormat';

/** Database name used by the application. */
export const MONGODB_DATABASE_NAME = 'illumineers-global';

export const COLLECTION_NAMES = {
    // Core app collections
    USER_PROFILES: 'userProfiles',
    DECKS: 'decks',
    VARIANT_CARD_PREFERENCES: 'variantCardPreferences',
    EMAIL_WHITELIST: 'emailWhitelist',
    GAME_RECORDS: 'gameRecords',
    GAME_SESSIONS: 'gameSessions',
    LORCANA_SETS: 'lorcanaSets',
    SERVER_SETTINGS: 'serverSettings',
    PROCESSED_KOFI_WEBHOOKS: 'KOFI_processedWebhooks',
    UNMATCHED_KOFI_WEBHOOKS: 'KOFI_unmatchedWebhooks',
    // Stats collections (PR#287)
    STATS_DECK_STATS: 'STATS_deck',
    STATS_DAILY_GAME_STATS: 'STATS_dailyGame',
    STATS_WEEKLY_GAME_STATS: 'STATS_weeklyGame',
    STATS_SET_GAME_STATS: 'STATS_setGame',
    // Ranking config
    RANKING_CONFIG: 'RANK_rankingConfig',
    PLAYER_RANKINGS: 'RANK_playerRankings',
    // Wallet & Tix
    TIX_WALLETS: 'TIX_wallets',
    TIX_LEDGER: 'TIX_ledger',
    RANK_SEASON_HISTORY: 'RANK_seasonHistory',

    /** Normalized catalog collection — Phase 1 (PR3). */
    CATALOG_ITEMS: 'CATALOG_items',

    /** Default Tix price per cosmetics catalog rarity (admin + seed + cache). */
    CATALOG_RARITY_PRICES: 'CATALOG_rarityPrices',

    /**
     * Cosmetics inventory domain.
     *
     * Cosmetic item identity (`CATALOG_items.key`) is an **opaque, stable string**
     * decoupled from CDN paths. Storage paths live exclusively in `assets.storageKey`.
     *
     * Examples of valid keys:
     *   `avatar.common.115_tfc`, `cardback.azurite-sea`, `title.season-12-champion`
     *
     * Never embed file paths in keys.
     */
    INV_USER_INVENTORIES: 'INV_userInventories',
    INV_GRANTS: 'INV_grants',
    SHOP_ROTATIONS: 'SHOP_rotations',
    SHOP_PURCHASES: 'SHOP_purchases',
} as const;

interface IUserScopedGameRecordFilters {
    setIds?: string[];
    matchmakingTypes?: MatchmakingType[];
    gameFormats?: LorcanaGameFormat[];
    startDate?: string;
    endDate?: string;
}

type IEndedAtRangeFilter = Partial<Record<'$gte' | '$lte', string>>;

// Global variable
let mongoDbService: MongoDBService;
let mongoDbServicePromise: Promise<MongoDBService | null> | null = null;

/**
 * Get a properly initialized MongoDB service
 * This ensures the service is only created once and properly initialized
 */
export async function getMongoDbServiceAsync() {
    // If we already have a fully initialized service, return it
    if (mongoDbService) {
        return mongoDbService;
    }

    // If initialization is in progress, wait for it to complete
    if (mongoDbServicePromise) {
        return mongoDbServicePromise;
    }

    const useLocalMongo = process.env.USE_LOCAL_MONGODB?.toLowerCase() === 'true' || process.env.USE_LOCAL_MONGODB === '1';
    if (process.env.ENVIRONMENT === 'development' && !useLocalMongo) {
        logger.info('MongoDB: Skipping init in development (set USE_LOCAL_MONGODB=true to enable)', {
            USE_LOCAL_MONGODB: process.env.USE_LOCAL_MONGODB ?? '(unset)'
        });
        return null;
    }

    // Create the initialization promise
    mongoDbServicePromise = (async () => {
        try {
            // Create a new instance
            const service = new MongoDBService();

            // Initialize it (this will ensure connection is established)
            await service.connectAsync();

            // Store the connected service
            mongoDbService = service;

            return service;
        } catch (err) {
            logger.error('Failed to connect to MongoDB', { error: err instanceof Error ? { message: err.message, stack: err.stack } : String(err) });
            return null;
        } finally {
            // Clear the promise so future calls can retry if this failed
            mongoDbServicePromise = null;
        }
    })();

    return await mongoDbServicePromise;
}

class MongoDBService {
    private static readonly GAME_RECORD_LIST_PROJECTION = {
        chatLog: 0,
        'player1RankSnapshot.mmrBefore': 0,
        'player1RankSnapshot.mmrAfter': 0,
        'player2RankSnapshot.mmrBefore': 0,
        'player2RankSnapshot.mmrAfter': 0,
    } as const;

    private client: MongoClient;
    private db: Db;
    private isLocalMode: boolean;
    private databaseName: string;

    public constructor() {
        this.isLocalMode = process.env.ENVIRONMENT === 'development';
        this.databaseName = MONGODB_DATABASE_NAME;

        // Configure MongoDB connection
        let connectionString: string;

        if (this.isLocalMode) {
            connectionString = process.env.MONGODB_URI || 'mongodb://localhost:27017';
            logger.info(`MongoDB service initialized in LOCAL mode with connection: ${connectionString}`);
        } else {
            Contract.assertNotNullLike(process.env.MONGODB_URI, 'MONGODB_URI is undefined for production');
            connectionString = process.env.MONGODB_URI;
            logger.info('MongoDB service initialized in PRODUCTION mode');
        }

        this.client = new MongoClient(connectionString);
    }

    public async connectAsync(): Promise<void> {
        try {
            await this.client.connect();
            this.db = this.client.db(this.databaseName);

            // Create indexes for better performance
            await this.createIndexesAsync();

            logger.info(`Connected to MongoDB database: ${this.databaseName}`);
        } catch (error) {
            logger.error('Error connecting to MongoDB:', { error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error) });
            throw error;
        }
    }

    public async disconnectAsync(): Promise<void> {
        try {
            await this.client.close();
            logger.info('Disconnected from MongoDB');
        } catch (error) {
            logger.error('Error disconnecting from MongoDB:', { error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error) });
            throw error;
        }
    }

    private async createIndexesAsync(): Promise<void> {
        try {
            // User profiles collection indexes
            const userProfiles = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            await userProfiles.createIndex({ id: 1 }, { unique: true });
            await userProfiles.createIndex({ username: 1 }, { unique: true });
            await userProfiles.createIndex({ email: 1 }, { unique: true, sparse: true });

            // Decks collection indexes
            const decks = this.db.collection(COLLECTION_NAMES.DECKS);
            await decks.createIndex({ id: 1 }, { unique: true });
            await decks.createIndex({ userId: 1 });

            // Variant preferences collection indexes
            const variantCardPreferences = this.db.collection(COLLECTION_NAMES.VARIANT_CARD_PREFERENCES);
            await variantCardPreferences.createIndex({ userId: 1 }, { unique: true });

            // Ko-fi email index — unique so one Ko-fi account maps to exactly one app account
            // Drop the old non-unique index if it exists before creating the unique one
            try {
                await userProfiles.dropIndex('kofiData.kofiEmail_1');
            } catch { /* index may not exist */ }
            await userProfiles.createIndex({ 'kofiData.kofiEmail': 1 }, { unique: true, sparse: true });

            // Ko-fi webhook idempotency: one record per kofi_transaction_id ever processed.
            // Prevents duplicate role updates when Ko-fi retries a webhook.
            const processedKofiWebhooks = this.db.collection(COLLECTION_NAMES.PROCESSED_KOFI_WEBHOOKS);
            await processedKofiWebhooks.createIndex({ kofi_transaction_id: 1 }, { unique: true });

            // Email whitelist collection indexes
            const emailWhitelist = this.db.collection(COLLECTION_NAMES.EMAIL_WHITELIST);
            await emailWhitelist.createIndex({ email: 1 }, { unique: true });

            // Game records collection indexes
            const gameRecords = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            await gameRecords.createIndex({ gameId: 1 }, { unique: true });
            await gameRecords.createIndex({ matchId: 1, sequenceNumber: 1 });
            await gameRecords.createIndex({ player1Id: 1 });
            await gameRecords.createIndex({ player2Id: 1 });
            // Compound indexes for efficient game-history pagination (cursor on endedAt + gameId)
            await gameRecords.createIndex({ player1Id: 1, endedAt: -1, gameId: 1 });
            await gameRecords.createIndex({ player2Id: 1, endedAt: -1, gameId: 1 });

            // Lorcana sets collection indexes
            const lorcanaSets = this.db.collection(COLLECTION_NAMES.LORCANA_SETS);
            await lorcanaSets.createIndex({ id: 1 }, { unique: true });

            // Game records: endedAt for daily aggregation range queries
            await gameRecords.createIndex({ endedAt: 1 });

            // Active game sessions (replay logs) — unique per active game, TTL sweep on expireAt
            const gameSessions = this.db.collection(COLLECTION_NAMES.GAME_SESSIONS);
            await gameSessions.createIndex({ gameId: 1 }, { unique: true });
            await gameSessions.createIndex({ lobbyId: 1 });
            await gameSessions.createIndex({ expireAt: 1 }, { expireAfterSeconds: 0 });

            // Deck stats collection indexes
            const deckStats = this.db.collection(COLLECTION_NAMES.STATS_DECK_STATS);
            await deckStats.createIndex({ deckId: 1 }, { unique: true });
            await deckStats.createIndex({ userId: 1 });

            // Daily game stats collection indexes
            const dailyGameStats = this.db.collection(COLLECTION_NAMES.STATS_DAILY_GAME_STATS);
            await dailyGameStats.createIndex({ date: 1 }, { unique: true });

            // Set game stats collection indexes
            const setGameStats = this.db.collection(COLLECTION_NAMES.STATS_SET_GAME_STATS);
            await setGameStats.createIndex({ setId: 1 }, { unique: true });

            // Weekly game stats collection indexes
            const weeklyGameStats = this.db.collection(COLLECTION_NAMES.STATS_WEEKLY_GAME_STATS);
            await weeklyGameStats.createIndex({ weekId: 1 }, { unique: true });

            // Player rankings collection indexes
            const playerRankings = this.db.collection(COLLECTION_NAMES.PLAYER_RANKINGS);
            await playerRankings.createIndex({ userId: 1 }, { unique: true });

            // Indexes for Master Illumineer leaderboard rank queries
            const rankedKeys = ['Ranked:core:bestOfOne', 'Ranked:core:bestOfThree', 'Ranked:infinity:bestOfOne', 'Ranked:infinity:bestOfThree'];
            for (const key of rankedKeys) {
                await playerRankings.createIndex(
                    { [`rankings.${key}.isMasterIllumineer`]: 1, [`rankings.${key}.mmr.rating`]: -1 },
                    { sparse: true }
                );
            }

            // TIX wallet indexes
            const tixWallets = this.db.collection(COLLECTION_NAMES.TIX_WALLETS);
            await tixWallets.createIndex({ userId: 1 }, { unique: true });

            // TIX ledger indexes
            const tixLedger = this.db.collection(COLLECTION_NAMES.TIX_LEDGER);
            await tixLedger.createIndex({ dedupKey: 1 }, { unique: true });
            await tixLedger.createIndex({ userId: 1, createdAt: -1 });

            // CATALOG_items indexes
            const catalogItems = this.db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
            await catalogItems.createIndex({ key: 1 }, { unique: true });
            await catalogItems.createIndex({ slot: 1, rarity: 1 });
            await catalogItems.createIndex({ tags: 1 });
            await catalogItems.createIndex({ enabled: 1, slot: 1 });
            await catalogItems.createIndex({ roleGrants: 1, enabled: 1 });

            const catalogRarityPrices = this.db.collection(COLLECTION_NAMES.CATALOG_RARITY_PRICES);
            await catalogRarityPrices.createIndex({ rarity: 1 }, { unique: true });

            // INV_userInventories indexes
            const invUserInventories = this.db.collection(COLLECTION_NAMES.INV_USER_INVENTORIES);
            await invUserInventories.createIndex({ userId: 1 }, { unique: true });
            await invUserInventories.createIndex({ userId: 1, 'items.itemKey': 1 });

            // INV_grants indexes
            const invGrants = this.db.collection(COLLECTION_NAMES.INV_GRANTS);
            await invGrants.createIndex({ dedupKey: 1 }, { unique: true });
            await invGrants.createIndex({ userId: 1, createdAt: -1 });
            await invGrants.createIndex({ source: 1, createdAt: -1 });

            // SHOP_rotations indexes (compound unique supports multiple versions per rotationId)
            const shopRotations = this.db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);
            try {
                await shopRotations.dropIndex('rotationId_1');
            } catch {
                // Index may not exist or name differs — safe to ignore.
            }
            await shopRotations.createIndex({ rotationId: 1, version: 1 }, { unique: true });
            await shopRotations.createIndex({ startsAt: 1, endsAt: 1 });
            await shopRotations.createIndex({ isActive: 1, startsAt: 1, endsAt: 1 });

            // SHOP_purchases indexes
            const shopPurchases = this.db.collection(COLLECTION_NAMES.SHOP_PURCHASES);
            await shopPurchases.createIndex({ dedupKey: 1 }, { unique: true });
            await shopPurchases.createIndex({ userId: 1, createdAt: -1 });
            await shopPurchases.createIndex({ rotationId: 1, rotationVersion: 1, itemKey: 1 });

            // Season history indexes
            const rankSeasonHistory = this.db.collection(COLLECTION_NAMES.RANK_SEASON_HISTORY);
            await rankSeasonHistory.createIndex({ userId: 1, seasonId: 1 }, { unique: true });
            await rankSeasonHistory.createIndex({ seasonId: 1 });

            logger.info('MongoDB indexes created successfully');

            // Seed static Lorcana sets (idempotent upserts — safe on every startup)
            await this.upsertLorcanaSetsAsync(LORCANA_SETS);
            logger.info(`MongoDB: seeded ${LORCANA_SETS.length} Lorcana sets`);
        } catch (error) {
            logger.error('Error creating MongoDB indexes:', { error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error) });
            throw error;
        }
    }

    /**
     * Find a user by their linked Ko-fi email address
     */
    public async findUserByKofiEmailAsync(email: string): Promise<IUserProfileDataEntity | null> {
        const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
        const result = await collection.findOne({ 'kofiData.kofiEmail': email.toLowerCase() });
        return result as unknown as IUserProfileDataEntity | null;
    }

    /**
     * Check if a Ko-fi email is available (not already linked to another account)
     * @param email Ko-fi email to check
     * @param excludeUserId If provided, excludes this user from the check (for updates)
     */
    public checkKofiEmailAvailabilityAsync(email: string, excludeUserId?: string): Promise<boolean> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const query: Filter<Document> = { 'kofiData.kofiEmail': email.toLowerCase() };
            if (excludeUserId) {
                query['id'] = { $ne: excludeUserId };
            }
            const existingUser = await collection.findOne(query);
            return !existingUser;
        }, 'Error checking Ko-fi email availability');
    }

    /**
     * Store an unmatched Ko-fi webhook for later linking
     */
    public async saveUnmatchedKofiWebhookAsync(data: Record<string, unknown>): Promise<void> {
        const collection = this.db.collection(COLLECTION_NAMES.UNMATCHED_KOFI_WEBHOOKS);
        const normalizedEmail = typeof data.email === 'string'
            ? data.email.trim().toLowerCase()
            : data.email;
        await collection.insertOne({
            ...data,
            email: normalizedEmail,
            receivedAt: new Date().toISOString(),
        });
    }

    /**
     * Find and remove unmatched Ko-fi webhooks for a given email, atomically.
     *
     * Uses `findOneAndDelete` in a loop instead of `find` + `deleteMany` so two
     * concurrent callers (e.g. a user firing two link requests in parallel)
     * cannot each read the same set of rows before either delete lands and
     * therefore apply the same pending webhooks twice.
     *
     * Each `findOneAndDelete` is atomic at the document level, so the loop
     * partitions the matching rows across concurrent callers: every row ends
     * up in exactly one caller's result set.
     */
    public async popUnmatchedKofiWebhooksAsync(email: string): Promise<Record<string, unknown>[]> {
        const collection = this.db.collection(COLLECTION_NAMES.UNMATCHED_KOFI_WEBHOOKS);
        const lowerEmail = email.toLowerCase();
        const results: Record<string, unknown>[] = [];

        // Bounded loop defensive against pathological cases (e.g. a webhook
        // being concurrently re-inserted by a stuck producer). In normal
        // operation the number of pending webhooks per email is ≤ a handful.
        const MAX_ITERATIONS = 1000;
        for (let i = 0; i < MAX_ITERATIONS; i++) {
            const doc = await collection.findOneAndDelete({ email: lowerEmail });
            if (!doc) {
                return results;
            }
            results.push(doc as unknown as Record<string, unknown>);
        }
        logger.warn('popUnmatchedKofiWebhooksAsync: iteration cap reached, check for producer loop', { email: lowerEmail });
        return results;
    }

    /**
     * Check whether a Ko-fi webhook with this transaction id has already been processed.
     * Used to dedupe webhook retries (Ko-fi retries on any 5xx response).
     */
    public async isKofiWebhookProcessedAsync(kofiTransactionId: string): Promise<boolean> {
        const collection = this.db.collection(COLLECTION_NAMES.PROCESSED_KOFI_WEBHOOKS);
        const existing = await collection.findOne({ kofi_transaction_id: kofiTransactionId });
        return !!existing;
    }

    /**
     * Mark a Ko-fi webhook transaction id as processed.
     *
     * Returns `true` if the id was newly recorded, `false` if it was already present
     * (duplicate Ko-fi retry arriving concurrently — safe to ignore).
     */
    public async markKofiWebhookProcessedAsync(
        kofiTransactionId: string,
        metadata: { type?: string; email?: string; tierName?: string | null }
    ): Promise<boolean> {
        const collection = this.db.collection(COLLECTION_NAMES.PROCESSED_KOFI_WEBHOOKS);
        try {
            await collection.insertOne({
                kofi_transaction_id: kofiTransactionId,
                type: metadata.type ?? null,
                email: metadata.email ?? null,
                tierName: metadata.tierName ?? null,
                processedAt: new Date().toISOString(),
            });
            return true;
        } catch (error: unknown) {
            // E11000 = duplicate key: another concurrent retry beat us to it.
            if (typeof error === 'object' && error !== null && 'code' in error && (error as Record<string, unknown>).code === 11000) {
                return false;
            }
            throw error;
        }
    }

    private async validateAndHandleAsync<T>(
        schema: z.ZodType<T>,
        data: unknown,
        context: string,
        deleteCorruptedData?: () => Promise<unknown>
    ): Promise<T | undefined> {
        if (!data) {
            return undefined;
        }
        const result = schema.safeParse(data);

        if (result.success) {
            return result.data;
        }

        // Handle validation failure
        logger.error(`Validation error in ${context}: attempting to delete corrupted data`, result.error.format());

        // If a deletion function is provided, execute it
        if (deleteCorruptedData) {
            try {
                await deleteCorruptedData();
                logger.info(`Successfully deleted corrupted data in ${context}`);
            } catch (deleteError) {
                logger.error(`Failed to delete corrupted data in ${context}:`, { error: deleteError instanceof Error ? { message: deleteError.message, stack: deleteError.stack } : String(deleteError) });
            }
        }

        throw new Error(`Data validation failed in ${context}: ${result.error.message}`);
    }

    /**
     * A utility method to wrap DB operations in a try-catch block.
     *
     * The `context` string is logged alongside any error so we can tell
     * which high-level operation failed (every call site passes a
     * human-readable description like "Error saving user profile").
     */
    private async executeDbOperationAsync<T>(operation: () => Promise<T>, context: string): Promise<T> {
        try {
            return await operation();
        } catch (error) {
            logger.error('An error occurred executing MongoDB operation', {
                context,
                error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error),
            });
            throw error;
        }
    }

    // User Profile Methods

    public saveUserProfileAsync(userData: IUserProfileDataEntity) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const document = {
                ...userData,
                preferences: userData.preferences || { cardback: null },
                createdAt: userData.createdAt || new Date().toISOString(),
                lastLogin: userData.lastLogin || new Date().toISOString()
            };

            // First, check if a user with this username already exists
            const existingUser = await collection.findOne({ username: userData.username });

            if (existingUser && existingUser.id !== userData.id) {
                // Username conflict: generate a unique username
                const baseUsername = userData.username;
                let counter = 1;
                let newUsername = `${baseUsername}_${counter}`;

                // Keep trying until we find a unique username
                while (await collection.findOne({ username: newUsername })) {
                    counter++;
                    newUsername = `${baseUsername}_${counter}`;
                }

                document.username = newUsername;
                logger.info(`Username conflict resolved: ${userData.username} -> ${newUsername} for user ${userData.id}`);
            }

            await collection.replaceOne(
                { id: userData.id },
                document,
                { upsert: true }
            );

            return { success: true, username: document.username };
        }, 'Error saving user profile');
    }

    public getUserProfileAsync(userId: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const result = await collection.findOne({ id: userId });

            if (!result) {
                return undefined;
            }

            return this.validateAndHandleAsync<IUserProfileDataEntity>(
                iUserProfileDataEntitySchema,
                result,
                `Get user profile ${userId}`,
                () => collection.deleteOne({ id: userId })
            );
        }, 'Error getting user profile');
    }

    public getUserProfileByUsernameAsync(username: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const result = await collection.findOne({ username });

            if (!result) {
                return undefined;
            }

            return this.validateAndHandleAsync<IUserProfileDataEntity>(
                iUserProfileDataEntitySchema,
                result,
                `Get user profile by username ${username}`,
                () => collection.deleteOne({ username })
            );
        }, 'Error getting user profile by username');
    }

    public checkUsernameAvailabilityAsync(username: string, excludeUserId?: string): Promise<boolean> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const query: Filter<Document> = { username };
            if (excludeUserId) {
                query['id'] = { $ne: excludeUserId };
            }
            const existingUser = await collection.findOne(query);
            return !existingUser;
        }, 'Error checking username availability');
    }

    public resolveUsernameConflictsAsync(): Promise<{ resolved: number; conflicts: { id: string; username: string; newUsername: string }[] }> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const conflicts: { id: string; username: string; newUsername: string }[] = [];

            // Find all users with duplicate usernames
            const pipeline = [
                { $group: { _id: '$username', count: { $sum: 1 }, users: { $push: { id: '$id', username: '$username' } } } },
                { $match: { count: { $gt: 1 } } }
            ];

            const duplicateGroups = await collection.aggregate(pipeline).toArray();

            for (const group of duplicateGroups) {
                const users = group.users;
                // Keep the first user with the original username, modify the rest
                for (let i = 1; i < users.length; i++) {
                    const user = users[i];
                    const baseUsername = user.username;
                    let counter = 1;
                    let newUsername = `${baseUsername}${counter}`;

                    // Find a unique username
                    while (await collection.findOne({ username: newUsername })) {
                        counter++;
                        newUsername = `${baseUsername}${counter}`;
                    }

                    // Update the user's username
                    await collection.updateOne(
                        { id: user.id },
                        { $set: { username: newUsername } }
                    );

                    conflicts.push({
                        id: user.id,
                        username: user.username,
                        newUsername: newUsername
                    });
                }
            }

            logger.info(`Resolved ${conflicts.length} username conflicts`);
            return { resolved: conflicts.length, conflicts };
        }, 'Error resolving username conflicts');
    }

    public updateUserProfileAsync(userId: string, updates: Partial<IUserProfileDataEntity>) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const result = await collection.updateOne(
                { id: userId },
                { $set: updates }
            );

            return result;
        }, 'Error updating user profile');
    }

    public getUserProfileByEmailAsync(email: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const result = await collection.findOne({ email: email.toLowerCase() });

            if (!result) {
                return undefined;
            }

            return this.validateAndHandleAsync<IUserProfileDataEntity>(
                iUserProfileDataEntitySchema,
                result,
                `Get user profile by email ${email}`,
                () => collection.deleteOne({ email: email.toLowerCase() })
            );
        }, 'Error getting user profile by email');
    }

    public checkEmailAvailabilityAsync(email: string, excludeUserId?: string): Promise<boolean> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const query: Filter<Document> = { email: email.toLowerCase() };
            if (excludeUserId) {
                query['id'] = { $ne: excludeUserId };
            }
            const existingUser = await collection.findOne(query);
            return !existingUser;
        }, 'Error checking email availability');
    }

    // Email Whitelist Methods
    public getEmailWhitelistAsync(): Promise<IEmailWhitelistEntry[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.EMAIL_WHITELIST);
            const results = await collection.find({}).toArray();

            if (!results || results.length === 0) {
                return [];
            }

            const validEntries: IEmailWhitelistEntry[] = [];

            for (const entry of results) {
                const validatedEntry = await this.validateAndHandleAsync<IEmailWhitelistEntry>(
                    iEmailWhitelistEntrySchema,
                    entry,
                    `Get email whitelist entry ${entry.email}`,
                    () => collection.deleteOne({ email: entry.email })
                );

                if (validatedEntry) {
                    validEntries.push(validatedEntry);
                }
            }

            return validEntries;
        }, 'Error getting email whitelist');
    }

    // User Deck Methods
    public saveDeckAsync(deckData: IDeckDataEntity) {
        return this.executeDbOperationAsync(async () => {
            await this.validateAndHandleAsync(
                iDeckDataEntitySchema,
                deckData,
                'Save deck'
            );

            const collection = this.db.collection(COLLECTION_NAMES.DECKS);
            await collection.replaceOne(
                { id: deckData.id },
                deckData,
                { upsert: true }
            );

            return { success: true };
        }, 'Error saving deck');
    }

    public getDeckAsync(userId: string, deckId: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.DECKS);
            let result = await collection.findOne({ id: deckId, userId });

            if (!result) {
                result = await collection.findOne({ id: deckId, 'deck.isBuiltInDeck': true });
            }
            if (!result) {
                return undefined;
            }

            return this.validateAndHandleAsync<IDeckDataEntity>(
                iDeckDataEntitySchema,
                result,
                `Get deck ${deckId}`,
                () => collection.deleteOne({ id: deckId, userId })
            );
        }, 'Error getting deck');
    }


    public getUserDecksAsync(userId: string, role: Role) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.DECKS);
            const results = await collection.find({
                $or: [
                    { userId: userId, isDeleted: { $ne: true } },
                    { 'deck.isBuiltInDeck': true }
                ]
            }).toArray();

            if (!results || results.length === 0) {
                return [];
            }

            const variantCardPreferences = checkVariantCardsPermitted(role) ? (await this.getVariantCardPreferencesAsync(userId)) : [];
            // Loop through each deck and validate
            const validDecks: IDeckDataEntity[] = [];

            for (const item of results) {
                try {
                    const validDeck = await this.validateAndHandleAsync<IDeckDataEntity>(
                        iDeckDataEntitySchema,
                        item,
                        `Validate deck ${item.id} in getUserDecks`,
                        () => collection.deleteOne({ id: item.id, userId })
                    );
                    // validateAndHandleAsync returns undefined when data is falsy; skip empty items
                    if (validDeck) {
                        validDecks.push(validDeck);
                    }
                } catch (error) {
                    logger.error('MongoDBService: Error in getUserDecks', { error: error instanceof Error ? { message: error.message, stack: error.stack } : String(error) });
                    continue; // Continue the operation if it fails
                }
            }

            const validDecksWithVariants = validDecks.map((info: IDeckDataEntity) => {
                return {
                    ...info,
                    deck: {
                        ...info.deck,
                        deckJSON: (info.deck.deckJSON ?? []).map((card) => {
                            const variantCardId = variantCardPreferences.find((pref) => pref.cardId === card['id'])?.variantCardId;
                            return {
                                ...card,
                                variant_card_id: variantCardId
                            };
                        })
                    }
                };
            });
            return validDecksWithVariants;
        }, 'Error getting user decks');
    }

    public getServerSettingsAsync(): Promise<IServerSettingsEntity | undefined> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection<IServerSettingsEntity>(COLLECTION_NAMES.SERVER_SETTINGS);
            const result = await collection.findOne({ _id: 'global' });

            if (!result) {
                return undefined;
            }

            // Do not pass deleteCorruptedData: singleton must not be deleted on validation failure.
            return this.validateAndHandleAsync<IServerSettingsEntity>(
                iServerSettingsEntitySchema,
                result,
                'Get server settings'
            );
        }, 'Error getting server settings');
    }

    public upsertServerSettingsAsync(settings: Partial<IServerSettingsEntity>): Promise<IServerSettingsEntity> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection<IServerSettingsEntity>(COLLECTION_NAMES.SERVER_SETTINGS);

            const existing = await collection.findOne({ _id: 'global' }) ?? {};
            const merged: IServerSettingsEntity = {
                ...existing,
                ...settings,
                _id: 'global'
            };

            const parsed = iServerSettingsEntitySchema.parse(merged);
            const { _id: _skipId, ...setFields } = parsed;
            void _skipId; // omit _id from $set — MongoDB rejects updates to immutable _id
            await collection.updateOne(
                { _id: 'global' },
                { $set: setFields },
                { upsert: true }
            );

            return parsed;
        }, 'Error updating server settings');
    }

    public updateDeckGameFormatsAsync(userId: string | undefined, deckId: string, gameFormats: string[], lastCheckedAt: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.DECKS);
            const filter: Record<string, unknown> = { id: deckId };
            if (userId !== undefined && userId !== '') {
                filter.userId = userId;
            } else {
                filter['deck.isBuiltInDeck'] = true;
            }
            await collection.updateOne(
                filter,
                {
                    $set: {
                        'deck.gameFormats': gameFormats,
                        lastTimeGameFormatUpdatedAt: lastCheckedAt,
                        updatedAt: new Date().toISOString()
                    }
                }
            );
        }, `Error updating deck game formats for deck ${deckId}, user ${userId}`);
    }

    public deleteDeckAsync(userId: string, deckId: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.DECKS);
            await collection.deleteOne({ id: deckId, userId, 'deck.isBuiltInDeck': false });
        }, 'Error deleting deck');
    }

    public recordNewLoginAsync(userId: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const result = await collection.updateOne(
                { id: userId },
                { $set: { lastLogin: new Date().toISOString() } }
            );

            return result;
        }, 'Error recording new login');
    }

    public saveUserSettingsAsync(userId: string, settings: UserPreferences) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const result = await collection.updateOne(
                { id: userId },
                { $set: { preferences: settings } }
            );

            return result;
        }, 'Error saving user settings');
    }

    /**
     * Update user preferences partially (supports nested updates)
     * @param userId User ID
     * @param preferences Partial preferences to update
     */
    public updateUserPreferencesAsync(userId: string, preferences: Partial<UserPreferences>): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);

            // Build update object for nested preferences
            const updateObject: Record<string, unknown> = {};

            const buildNestedUpdate = (obj: Record<string, unknown>, basePath: string[]) => {
                for (const key in obj) {
                    const value = obj[key];
                    if (value !== undefined) {
                        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                            // It's a nested object, recurse
                            buildNestedUpdate(value as Record<string, unknown>, [...basePath, key]);
                        } else {
                            const path = [...basePath, key].join('.');
                            updateObject[`preferences.${path}`] = value;
                        }
                    }
                }
            };

            buildNestedUpdate(preferences as Record<string, unknown>, []);

            if (Object.keys(updateObject).length === 0) {
                return;
            }

            await collection.updateOne(
                { id: userId },
                { $set: updateObject }
            );
        }, 'Error updating user preferences');
    }

    // Variant Preferences Methods

    public getVariantCardPreferencesAsync(userId: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.VARIANT_CARD_PREFERENCES);
            const result = await collection.findOne({ userId });

            if (!result) {
                return [];
            }

            const validatedEntity = await this.validateAndHandleAsync<IVariantCardPreferencesEntity>(
                iVariantCardPreferencesEntitySchema,
                result,
                `Get variant preferences for user ${userId}`,
                () => collection.deleteOne({ userId })
            );

            return validatedEntity?.list ?? [];
        }, 'Error getting variant preferences');
    }

    public updateVariantCardPreferencesAsync(userId: string, cardId: string, variantCardId: string, rarity: Rarity, effect: VariantCardEffect | undefined) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.VARIANT_CARD_PREFERENCES);

            const setFields: Record<string, unknown> = {
                'list.$.variantCardId': variantCardId,
                'list.$.rarity': rarity,
                updatedAt: new Date().toISOString()
            };

            const unsetFields: Record<string, unknown> = {};
            if (effect !== undefined) {
                setFields['list.$.effect'] = effect;
            } else {
                unsetFields['list.$.effect'] = '';
            }

            const updateOp: UpdateFilter<Document> = { $set: setFields };
            if (Object.keys(unsetFields).length > 0) {
                updateOp.$unset = unsetFields;
            }

            // First, try to update existing card in the list
            const updateResult = await collection.updateOne(
                { userId, 'list.cardId': cardId },
                updateOp
            );

            // If no document was matched, the cardId doesn't exist in the list, so add it
            if (updateResult.matchedCount === 0) {
                type VariantListEntry = IVariantCardPreferencesEntity['list'][number];
                const newEntry: VariantListEntry = effect !== undefined
                    ? { cardId, variantCardId, rarity, effect }
                    : { cardId, variantCardId, rarity };
                await collection.updateOne(
                    { userId },
                    {
                        $setOnInsert: {
                            userId: userId
                        },
                        $push: {
                            list: newEntry as unknown
                        } as unknown as UpdateFilter<Document>,
                        $set: {
                            updatedAt: new Date().toISOString()
                        }
                    } as unknown as UpdateFilter<Document>,
                    { upsert: true }
                );
            }

            return { success: true };
        }, 'Error updating variant preferences');
    }

    // Game Record Methods
    public saveGameRecordAsync(gameRecord: IGameRecordEntity) {
        return this.executeDbOperationAsync(async () => {
            await this.validateAndHandleAsync(
                iGameRecordEntitySchema,
                gameRecord,
                'Save game record'
            );

            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            await collection.replaceOne(
                { gameId: gameRecord.gameId },
                gameRecord,
                { upsert: true }
            );

            return { success: true };
        }, 'Error saving game record');
    }

    // Game Session Methods (active replay logs for cross-deploy resume)
    public saveGameSessionAsync(session: IGameSessionEntity) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_SESSIONS);
            await collection.replaceOne(
                { gameId: session.gameId },
                session,
                { upsert: true }
            );
            return { success: true };
        }, 'Error saving game session');
    }

    public getAllGameSessionsAsync(): Promise<IGameSessionEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection<IGameSessionEntity>(COLLECTION_NAMES.GAME_SESSIONS);
            return await collection.find({}).toArray();
        }, 'Error fetching game sessions');
    }

    public deleteGameSessionAsync(gameId: string) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_SESSIONS);
            await collection.deleteOne({ gameId });
            return { success: true };
        }, 'Error deleting game session');
    }

    /**
     * Atomically appends a single command to a game session's replay log via $push.
     * Called inline from Lobby.onGameMessage after the engine accepts the command,
     * adding one Mongo write per move on the hot path.
     */
    public appendCommandToGameSessionAsync(gameId: string, entry: IGameCommandLogEntry) {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_SESSIONS);
            await collection.updateOne(
                { gameId },
                { $push: { commands: entry } } as unknown as UpdateFilter<Document>
            );
            return { success: true };
        }, 'Error appending command to game session');
    }

    /**
     * Stamps a Bo3 match concession/timeout result onto all game records
     * already saved for that match. Called when the match ends between games
     * (no active game object) so there is no new game record to save.
     */
    public updateBo3MatchEndResultAsync(matchId: string, endResult: IBo3SetEndResultEntity): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            await collection.updateMany(
                { matchId, gamesToWinMode: GamesToWinMode.BestOfThree as const },
                { $set: { bo3SetEndResult: endResult } }
            );
        }, 'Error updating Bo3 match end result');
    }

    /**
     * Patches ranking snapshots onto an already-persisted game record.
     * Used when a Bo3 set ends between games (concede/timeout at score 1-1)
     * so the last game record gets the ranking data populated post-hoc.
     */
    public patchGameRankingSnapshotsAsync(
        matchId: string,
        sequenceNumber: number,
        player1RankSnapshot: IPlayerRankSnapshot,
        player2RankSnapshot: IPlayerRankSnapshot,
        rankingConfigId?: string
    ): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const patch: Record<string, unknown> = {
                player1RankSnapshot,
                player2RankSnapshot,
            };
            if (rankingConfigId !== undefined) {
                patch.rankingConfigId = rankingConfigId;
            }
            await collection.updateOne(
                { matchId, sequenceNumber },
                { $set: patch }
            );
        }, 'Error patching game ranking snapshots');
    }

    private buildUserScopedGameRecordFilter(
        userId: string,
        options: IUserScopedGameRecordFilters
    ): Record<string, unknown> {
        const filter: Record<string, unknown> = {
            $or: [{ player1Id: userId }, { player2Id: userId }],
        };

        if (options.setIds && options.setIds.length > 0) {
            filter.setId = { $in: options.setIds };
        }

        if (options.matchmakingTypes && options.matchmakingTypes.length > 0) {
            filter.matchmakingType = { $in: options.matchmakingTypes };
        }

        if (options.gameFormats && options.gameFormats.length > 0) {
            filter.gameFormat = { $in: options.gameFormats };
        }

        return filter;
    }

    private createEndedAtRangeFilter(startDate?: string, endDate?: string): IEndedAtRangeFilter | null {
        const endedAtRange: IEndedAtRangeFilter = {};

        if (startDate) {
            endedAtRange.$gte = startDate;
        }

        if (endDate) {
            endedAtRange.$lte = endDate;
        }

        return Object.keys(endedAtRange).length > 0 ? endedAtRange : null;
    }

    /**
     * Fetches game records for a user with cursor-based pagination.
     * Returns games sorted by endedAt descending (newest first).
     * Projects out chatLog to keep payloads small.
     */
    public getGameRecordsByUserAsync(
        userId: string,
        options: {
            cursor?: string;              // Compound cursor: "endedAt|gameId"
            limit?: number;               // default 20
            gamesToWinMode?: GamesToWinMode;
            setIds?: string[];            // filter by setId (uses $in)
            matchmakingTypes?: MatchmakingType[];  // filter by matchmakingType (uses $in)
            gameFormats?: LorcanaGameFormat[];     // filter by gameFormat (uses $in)
            startDate?: string;           // ISO date — only games ended on or after this date
            endDate?: string;             // ISO date — only games ended before this date
        } = {}
    ): Promise<IGameRecordEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const limit = options.limit ?? 20;
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const filter = this.buildUserScopedGameRecordFilter(userId, options);

            // Compound cursor on (endedAt, gameId) to avoid skipping/duplicating
            // records when multiple games share the same endedAt timestamp.
            if (options.cursor) {
                const parts = options.cursor.split('|');
                const cursorDate = parts[0];
                const cursorGameId = parts[1];
                if (cursorDate && cursorGameId) {
                    filter.$and = [
                        {
                            $or: [
                                { endedAt: { $lt: cursorDate } },
                                { endedAt: cursorDate, gameId: { $lt: cursorGameId } },
                            ],
                        },
                    ];
                } else {
                    // Fallback: treat as simple endedAt cursor
                    filter.endedAt = { $lt: options.cursor };
                }
            }

            if (options.gamesToWinMode) {
                filter.gamesToWinMode = options.gamesToWinMode;
            }

            // Date range filter — appended to $and so it composes with the cursor clause
            const endedAtRange = this.createEndedAtRangeFilter(options.startDate, options.endDate);
            if (endedAtRange) {
                if (!filter.$and) {
                    filter.$and = [];
                }
                (filter.$and as unknown[]).push({ endedAt: endedAtRange });
            }

            const docs = await collection
                .find(filter)
                .project(MongoDBService.GAME_RECORD_LIST_PROJECTION)
                .sort({ endedAt: -1, gameId: -1 })
                .limit(limit + 1)
                .toArray();

            return docs as unknown as IGameRecordEntity[];
        }, 'Error fetching game records by user');
    }

    /**
     * Fetches all game records for a given matchId, sorted by sequenceNumber.
     * Used to expand a Bo3 match and see individual games.
     */
    public getGameRecordsByMatchIdAsync(matchId: string): Promise<IGameRecordEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const docs = await collection
                .find({ matchId })
                .project(MongoDBService.GAME_RECORD_LIST_PROJECTION)
                .sort({ sequenceNumber: 1 })
                .toArray();
            return docs as unknown as IGameRecordEntity[];
        }, 'Error fetching game records by matchId');
    }

    /**
     * Fetches the chatLog for a single game record.
     * Used by the "Game Log" button in game history.
     */
    public getGameLogAsync(gameId: string): Promise<ISerializedMessage[] | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const doc = await collection.findOne(
                { gameId },
                { projection: { chatLog: 1 } }
            );
            return (doc?.chatLog as ISerializedMessage[] | undefined) ?? null;
        }, 'Error fetching game log');
    }

    /**
     * Fetches just the participant IDs for a game record.
     * Used for authorization checks.
     */
    public getGameRecordParticipantsAsync(gameId: string): Promise<{ player1Id: string; player2Id: string } | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const doc = await collection.findOne(
                { gameId },
                { projection: { player1Id: 1, player2Id: 1 } }
            );
            if (!doc) {
                return null;
            }
            return { player1Id: doc.player1Id as string, player2Id: doc.player2Id as string };
        }, 'Error fetching game record participants');
    }

    /**
     * Distinct set / queue / format / mode values appearing in this user's finished games.
     * Single aggregation — used by the client for history filters without loading deck stats.
     */
    public getGameHistoryAvailableFiltersForUserAsync(userId: string): Promise<{
        setIds: string[];
        matchmakingTypes: string[];
        formats: string[];
        modes: string[];
    }> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const rows = await collection
                .aggregate([
                    { $match: { $or: [{ player1Id: userId }, { player2Id: userId }] } },
                    {
                        $group: {
                            _id: null,
                            setIds: { $addToSet: '$setId' },
                            matchmakingTypes: { $addToSet: '$matchmakingType' },
                            formats: { $addToSet: '$gameFormat' },
                            modes: { $addToSet: '$gamesToWinMode' },
                        },
                    },
                ])
                .toArray();

            if (rows.length === 0) {
                return { setIds: [], matchmakingTypes: [], formats: [], modes: [] };
            }

            const row = rows[0] as {
                setIds?: unknown[];
                matchmakingTypes?: unknown[];
                formats?: unknown[];
                modes?: unknown[];
            };

            const isNonEmptyString = (v: unknown): v is string =>
                typeof v === 'string' && v.length > 0;

            return {
                setIds: (row.setIds ?? []).filter(isNonEmptyString).sort(),
                matchmakingTypes: (row.matchmakingTypes ?? []).filter(isNonEmptyString).sort(),
                formats: (row.formats ?? []).filter(isNonEmptyString).sort(),
                modes: (row.modes ?? []).filter(isNonEmptyString).sort(),
            };
        }, 'Error fetching game history available filters');
    }

    /**
     * Aggregates game stats for a user from game records, matching the given filters.
     * Returns counts for total/wins/losses/draws and OTP/OTD breakdowns.
     */
    public getGameStatsForUserAsync(
        userId: string,
        options: {
            gamesToWinModes?: GamesToWinMode[];
            setIds?: string[];
            matchmakingTypes?: MatchmakingType[];
            gameFormats?: LorcanaGameFormat[];
            startDate?: string;
            endDate?: string;
        } = {}
    ): Promise<{
            total: number;
            wins: number;
            losses: number;
            draws: number;
            otpGames: number;
            otpWins: number;
            otdGames: number;
            otdWins: number;
        }> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const match = this.buildUserScopedGameRecordFilter(userId, options);

            if (options.gamesToWinModes && options.gamesToWinModes.length > 0) {
                match.gamesToWinMode = { $in: options.gamesToWinModes };
            }

            const endedAtRange = this.createEndedAtRangeFilter(options.startDate, options.endDate);
            if (endedAtRange) {
                match.endedAt = endedAtRange;
            }

            const pipeline = [
                { $match: match },
                {
                    $project: {
                        isPlayer1: { $eq: ['$player1Id', userId] },
                        winnerId: 1,
                        firstPlayerId: 1,
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        wins: {
                            $sum: {
                                $cond: [{ $eq: ['$winnerId', userId] }, 1, 0]
                            }
                        },
                        draws: {
                            $sum: {
                                $cond: [{ $eq: ['$winnerId', 'draw'] }, 1, 0]
                            }
                        },
                        otpGames: {
                            $sum: {
                                $cond: [{ $eq: ['$firstPlayerId', userId] }, 1, 0]
                            }
                        },
                        otpWins: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $eq: ['$firstPlayerId', userId] },
                                            { $eq: ['$winnerId', userId] },
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                        otdGames: {
                            $sum: {
                                $cond: [{ $ne: ['$firstPlayerId', userId] }, 1, 0]
                            }
                        },
                        otdWins: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $ne: ['$firstPlayerId', userId] },
                                            { $eq: ['$winnerId', userId] },
                                        ]
                                    },
                                    1,
                                    0
                                ]
                            }
                        },
                    }
                }
            ];

            const results = await collection.aggregate(pipeline).toArray();
            if (results.length === 0) {
                return { total: 0, wins: 0, losses: 0, draws: 0, otpGames: 0, otpWins: 0, otdGames: 0, otdWins: 0 };
            }

            const r = results[0];
            return {
                total: r.total as number ?? 0,
                wins: r.wins as number ?? 0,
                losses: ((r.total as number) ?? 0) - ((r.wins as number) ?? 0) - ((r.draws as number) ?? 0),
                draws: r.draws as number ?? 0,
                otpGames: r.otpGames as number ?? 0,
                otpWins: r.otpWins as number ?? 0,
                otdGames: r.otdGames as number ?? 0,
                otdWins: r.otdWins as number ?? 0,
            };
        }, 'Error aggregating game stats for user');
    }

    /**
     * Aggregates match-level stats for a user from Bo3 game records.
     * Groups by matchId, counts wins per player in each match, then determines match outcomes.
     */
    public getMatchStatsForUserAsync(
        userId: string,
        options: {
            setIds?: string[];
            matchmakingTypes?: MatchmakingType[];
            gameFormats?: LorcanaGameFormat[];
            startDate?: string;
            endDate?: string;
        } = {}
    ): Promise<{
            totalMatches: number;
            matchWins: number;
            matchLosses: number;
            matchDraws: number;
            otpMatches: number;
            otpMatchWins: number;
            otdMatches: number;
            otdMatchWins: number;
        }> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const match = this.buildUserScopedGameRecordFilter(userId, options);
            match.gamesToWinMode = GamesToWinMode.BestOfThree;

            const endedAtRange = this.createEndedAtRangeFilter(options.startDate, options.endDate);
            if (endedAtRange) {
                match.endedAt = endedAtRange;
            }

            const pipeline = [
                { $match: match },
                // Sort by sequenceNumber so $first picks up game 1's firstPlayerId
                { $sort: { sequenceNumber: 1 } },
                // Group by matchId — count wins for this user and opponent in each match,
                // and collect bo3SetEndResult data
                {
                    $group: {
                        _id: '$matchId',
                        myWins: {
                            $sum: { $cond: [{ $eq: ['$winnerId', userId] }, 1, 0] }
                        },
                        opponentWins: {
                            $sum: {
                                $cond: [
                                    { $and: [{ $ne: ['$winnerId', userId] }, { $ne: ['$winnerId', 'draw'] }] },
                                    1, 0
                                ]
                            }
                        },
                        totalGames: { $sum: 1 },
                        // Track first game's firstPlayerId to know if user was OTP for the match
                        firstGameFirstPlayer: { $first: '$firstPlayerId' },
                        // Collect bo3SetEndResult forfeiting player (present only when match ended by concede/timeout)
                        _concedingPlayerId: { $max: '$bo3SetEndResult.concedingPlayerId' },
                        _timeoutPlayerId: { $max: '$bo3SetEndResult.timeoutPlayerId' },
                    }
                },
                // Derive the forfeiting player id (null if match ended naturally or by crash)
                {
                    $addFields: {
                        _forfeitingPlayerId: {
                            $cond: {
                                if: { $or: [
                                    { $ne: [{ $ifNull: ['$_concedingPlayerId', null] }, null] },
                                    { $ne: [{ $ifNull: ['$_timeoutPlayerId', null] }, null] },
                                ] },
                                then: { $ifNull: ['$_concedingPlayerId', '$_timeoutPlayerId'] },
                                else: null
                            }
                        }
                    }
                },
                // Exclude incomplete matches: a match is complete only if a player reached 2 wins
                // OR there is a known forfeiting player (concede/timeout). Server crashes produce
                // neither condition and must be excluded entirely.
                {
                    $match: {
                        $or: [
                            { myWins: { $gte: 2 } },
                            { opponentWins: { $gte: 2 } },
                            { _forfeitingPlayerId: { $ne: null } },
                        ]
                    }
                },
                // Compute match result, using _forfeitingPlayerId when present to override win/loss
                {
                    $project: {
                        matchWon: {
                            $cond: [
                                { $ne: ['$_forfeitingPlayerId', null] },
                                // Forfeiting player known: I won if the forfeiting player is NOT me
                                { $ne: ['$_forfeitingPlayerId', userId] },
                                // Natural completion: I won if I reached 2 wins
                                { $gte: ['$myWins', 2] }
                            ]
                        },
                        matchLost: {
                            $cond: [
                                { $ne: ['$_forfeitingPlayerId', null] },
                                // Forfeiting player known: I lost if the forfeiting player IS me
                                { $eq: ['$_forfeitingPlayerId', userId] },
                                // Natural completion: I lost if opponent reached 2 wins
                                { $gte: ['$opponentWins', 2] }
                            ]
                        },
                        // In well-defined Bo3 matches there are no draws; this is always false after filtering
                        isDraw: { $literal: false },
                        wasOtp: { $eq: ['$firstGameFirstPlayer', userId] },
                    }
                },
                // Aggregate all matches
                {
                    $group: {
                        _id: null,
                        totalMatches: { $sum: 1 },
                        matchWins: { $sum: { $cond: ['$matchWon', 1, 0] } },
                        matchLosses: { $sum: { $cond: ['$matchLost', 1, 0] } },
                        matchDraws: { $sum: { $cond: ['$isDraw', 1, 0] } },
                        otpMatches: { $sum: { $cond: ['$wasOtp', 1, 0] } },
                        otpMatchWins: { $sum: { $cond: [{ $and: ['$wasOtp', '$matchWon'] }, 1, 0] } },
                        otdMatches: { $sum: { $cond: [{ $not: '$wasOtp' }, 1, 0] } },
                        otdMatchWins: { $sum: { $cond: [{ $and: [{ $not: '$wasOtp' }, '$matchWon'] }, 1, 0] } },
                    }
                }
            ];

            const results = await collection.aggregate(pipeline).toArray();
            if (results.length === 0) {
                return { totalMatches: 0, matchWins: 0, matchLosses: 0, matchDraws: 0, otpMatches: 0, otpMatchWins: 0, otdMatches: 0, otdMatchWins: 0 };
            }

            const r = results[0];
            return {
                totalMatches: r.totalMatches as number ?? 0,
                matchWins: r.matchWins as number ?? 0,
                matchLosses: r.matchLosses as number ?? 0,
                matchDraws: r.matchDraws as number ?? 0,
                otpMatches: r.otpMatches as number ?? 0,
                otpMatchWins: r.otpMatchWins as number ?? 0,
                otdMatches: r.otdMatches as number ?? 0,
                otdMatchWins: r.otdMatchWins as number ?? 0,
            };
        }, 'Error aggregating match stats for user');
    }

    public getLorcanaSetsAsync(): Promise<ILorcanaSetEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.LORCANA_SETS);
            const docs = await collection.find({}).sort({ releaseDate: 1 })
                .toArray();
            return docs as unknown as ILorcanaSetEntity[];
        }, 'Error fetching lorcana sets');
    }

    public upsertLorcanaSetsAsync(sets: ILorcanaSetEntity[]): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.LORCANA_SETS);
            for (const set of sets) {
                await collection.replaceOne({ id: set.id }, set, { upsert: true });
            }
        }, 'Error upserting lorcana sets');
    }

    // --- Catalog (CATALOG_items) ---

    public listCatalogItemsAsync(includeDisabled = false): Promise<ICatalogItem[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
            const filter = includeDisabled ? {} : { enabled: true };
            const docs = await collection.find(filter).toArray();
            return docs as unknown as ICatalogItem[];
        }, 'Error fetching catalog items');
    }

    public getCatalogItemByKeyAsync(key: string): Promise<ICatalogItem | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
            const doc = await collection.findOne({ key });
            return (doc as unknown as ICatalogItem | null) ?? null;
        }, 'Error fetching catalog item by key');
    }

    public upsertCatalogItemAsync(item: ICatalogItem): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
            const { _id: _omit, ...fields } = item;
            void _omit;
            const now = new Date().toISOString();
            await collection.updateOne(
                { key: item.key },
                { $set: { ...fields, updatedAt: now } },
                { upsert: true }
            );
        }, 'Error upserting catalog item');
    }

    public deleteCatalogItemAsync(key: string): Promise<boolean> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
            const res = await collection.deleteOne({ key });
            return res.deletedCount === 1;
        }, 'Error deleting catalog item');
    }

    // --- Catalog rarity prices (CATALOG_rarityPrices) ---

    public listCatalogRarityPricesAsync(): Promise<ICatalogRarityPriceRow[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.CATALOG_RARITY_PRICES);
            const docs = await collection.find({}).toArray();
            return docs.map((d) => ({
                rarity: d.rarity as ICatalogRarityPriceRow['rarity'],
                priceTix: d.priceTix === undefined || d.priceTix === null ? null : (d.priceTix as number),
                updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : undefined,
            }));
        }, 'Error listing catalog rarity prices');
    }

    public upsertCatalogRarityPriceAsync(row: ICatalogRarityPriceRow): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.CATALOG_RARITY_PRICES);
            const now = new Date().toISOString();
            await collection.updateOne(
                { rarity: row.rarity },
                { $set: { rarity: row.rarity, priceTix: row.priceTix, updatedAt: now } },
                { upsert: true }
            );
        }, 'Error upserting catalog rarity price');
    }

    // --- Deck Stats Methods ---

    public getDeckStatsAsync(deckId: string): Promise<IDeckStatsEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_DECK_STATS);
            const doc = await collection.findOne({ deckId });
            return doc as unknown as IDeckStatsEntity | null;
        }, 'Error fetching deck stats');
    }

    public getDeckStatsByUserAsync(userId: string): Promise<IDeckStatsEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_DECK_STATS);
            const docs = await collection.find({ userId }).toArray();
            return docs as unknown as IDeckStatsEntity[];
        }, 'Error fetching deck stats by user');
    }

    public getDeckStatsByIdsAsync(deckIds: string[], userId: string): Promise<IDeckStatsEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_DECK_STATS);
            const docs = await collection.find({
                deckId: { $in: deckIds },
                userId
            }).toArray();
            return docs as unknown as IDeckStatsEntity[];
        }, 'Error fetching deck stats by ids');
    }

    public getDeckStatIdsForUserAsync(userId: string): Promise<string[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_DECK_STATS);
            const docs = await collection.find({ userId }, { projection: { deckId: 1, _id: 0 } }).toArray();
            return docs.map((doc) => doc.deckId as string);
        }, 'Error fetching deck stat ids for user');
    }

    public upsertDeckStatsAsync(stats: IDeckStatsEntity): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            // Strip MongoDB _id before validation (may be an ObjectId from a prior read)
            const { _id: _omit, ...setFields } = stats;

            await this.validateAndHandleAsync(
                iDeckStatsEntitySchema,
                setFields,
                'Upsert deck stats'
            );

            const collection = this.db.collection(COLLECTION_NAMES.STATS_DECK_STATS);
            await collection.replaceOne(
                { deckId: stats.deckId },
                setFields,
                { upsert: true }
            );
        }, 'Error upserting deck stats');
    }

    // --- Daily Game Stats Methods ---

    public getDailyGameStatsAsync(date: string): Promise<IDailyGameStatsEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_DAILY_GAME_STATS);
            const doc = await collection.findOne({ date });
            return doc as unknown as IDailyGameStatsEntity | null;
        }, 'Error fetching daily game stats');
    }

    public getDailyGameStatsRangeAsync(from: string, to: string): Promise<IDailyGameStatsEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_DAILY_GAME_STATS);
            const docs = await collection.find({ date: { $gte: from, $lte: to } })
                .sort({ date: 1 })
                .toArray();
            return docs as unknown as IDailyGameStatsEntity[];
        }, 'Error fetching daily game stats range');
    }

    public upsertDailyGameStatsAsync(stats: IDailyGameStatsEntity): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            await this.validateAndHandleAsync(
                iDailyGameStatsEntitySchema,
                stats,
                'Upsert daily game stats'
            );

            const collection = this.db.collection(COLLECTION_NAMES.STATS_DAILY_GAME_STATS);
            const { _id: _omit, ...setFields } = stats;
            await collection.replaceOne(
                { date: stats.date },
                setFields,
                { upsert: true }
            );
        }, 'Error upserting daily game stats');
    }

    // --- Set Game Stats Methods ---

    public getSetGameStatsAsync(setId: string): Promise<ISetGameStatsEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_SET_GAME_STATS);
            const doc = await collection.findOne({ setId });
            return doc as unknown as ISetGameStatsEntity | null;
        }, 'Error fetching set game stats');
    }

    public getAvailableSetStatsIdsAsync(): Promise<string[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_SET_GAME_STATS);
            const docs = await collection.find({}, { projection: { setId: 1, _id: 0 } }).sort({ setId: 1 })
                .toArray();
            return docs.map((doc) => doc.setId as string);
        }, 'Error fetching available set stats ids');
    }

    // --- Weekly Game Stats Methods ---

    public getWeeklyGameStatsAsync(weekId: string): Promise<IWeeklyGameStatsEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_WEEKLY_GAME_STATS);
            const doc = await collection.findOne({ weekId });
            return doc as unknown as IWeeklyGameStatsEntity | null;
        }, 'Error fetching weekly game stats');
    }

    public getAllWeeklyGameStatsSummariesAsync(): Promise<{ weekId: string; weekStart: string; weekEnd: string }[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.STATS_WEEKLY_GAME_STATS);
            const docs = await collection.find({}, { projection: { weekId: 1, weekStart: 1, weekEnd: 1, _id: 0 } })
                .sort({ weekId: -1 })
                .toArray();
            return docs as unknown as { weekId: string; weekStart: string; weekEnd: string }[];
        }, 'Error fetching weekly game stats summaries');
    }

    // Player Ranking Methods
    public getPlayerRankingAsync(userId: string): Promise<IPlayerRankingEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.PLAYER_RANKINGS);
            const doc = await collection.findOne({ userId });
            if (!doc) {
                return null;
            }
            // Strip MongoDB ObjectId so downstream Zod validation sees a plain object
            const { _id, ...rest } = doc;
            return rest as unknown as IPlayerRankingEntity;
        }, 'Error fetching player ranking');
    }

    /**
     * Returns the rank position and total count of Master Illumineer players
     * for a given ranking key, based on MMR rating.
     * Rank 1 = highest MMR. Returns null if the player is not Master Illumineer.
     */
    public getMasterIllumineerRankAsync(
        rankingKey: string,
        playerRating: number,
        excludeUserId?: string
    ): Promise<{ rank: number; total: number } | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.PLAYER_RANKINGS);

            const isMasterField = `rankings.${rankingKey}.isMasterIllumineer`;
            const ratingField = `rankings.${rankingKey}.mmr.rating`;

            // Count total Master Illumineer players for this key
            const total = await collection.countDocuments({
                [isMasterField]: true,
            });

            if (total === 0) {
                return null;
            }

            // Count how many MI players have a HIGHER rating than this player.
            // When excludeUserId is provided (used for "before" rank queries after ratings
            // have already been saved), exclude that player's own document so their updated
            // row does not inflate the count.
            const playersAboveFilter: Record<string, unknown> = {
                [isMasterField]: true,
                [ratingField]: { $gt: playerRating },
            };
            if (excludeUserId) {
                playersAboveFilter['userId'] = { $ne: excludeUserId };
            }
            const playersAbove = await collection.countDocuments(playersAboveFilter);

            return {
                rank: playersAbove + 1,
                total,
            };
        }, 'Error computing Master Illumineer rank');
    }

    public upsertPlayerRankingAsync(ranking: IPlayerRankingEntity): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            await this.validateAndHandleAsync(
                iPlayerRankingEntitySchema,
                ranking,
                'Upsert player ranking'
            );
            const collection = this.db.collection(COLLECTION_NAMES.PLAYER_RANKINGS);
            await collection.replaceOne(
                { userId: ranking.userId },
                ranking,
                { upsert: true }
            );
        }, 'Error upserting player ranking');
    }

    // --- Ranking Config Methods ---

    /**
     * Returns the currently active ranking config document, or null if none exists.
     */
    public getRankingConfigAsync(): Promise<IRankingConfigEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.RANKING_CONFIG);
            const doc = await collection
                .find({ isActive: true })
                .sort({ version: -1 })
                .limit(1)
                .toArray();
            if (doc.length === 0) {
                return null;
            }
            const { _id, ...rest } = doc[0];
            void _id;
            // Validate shape
            const parsed = iRankingConfigEntitySchema.safeParse(rest);
            if (!parsed.success) {
                logger.error('rankingConfig: validation failed on read', parsed.error.format());
                return null;
            }
            return parsed.data;
        }, 'Error fetching ranking config');
    }

    /**
     * Returns the most recent ranking config document regardless of isActive status.
     * Use this to check whether any config has ever been seeded.
     */
    public getLatestRankingConfigAsync(): Promise<IRankingConfigEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.RANKING_CONFIG);
            const doc = await collection
                .find({})
                .sort({ version: -1 })
                .limit(1)
                .toArray();
            if (doc.length === 0) {
                return null;
            }
            return doc[0] as unknown as IRankingConfigEntity;
        }, 'Error getting latest ranking config');
    }

    /**
     * Inserts a new ranking config document.
     */
    public insertRankingConfigAsync(doc: Omit<IRankingConfigEntity, '_id'>): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.RANKING_CONFIG);
            await collection.insertOne(doc as IRankingConfigEntity);
        }, 'Error inserting ranking config');
    }

    /**
     * Sets all existing ranking config documents to isActive: false.
     */
    public deactivateAllRankingConfigsAsync(): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.RANKING_CONFIG);
            await collection.updateMany({}, { $set: { isActive: false } });
        }, 'Error deactivating ranking configs');
    }

    // --- Wallet Methods ---

    /**
     * Returns the wallet document for a user, or null if not found.
     */
    public getWalletAsync(userId: string): Promise<IUserWalletEntity | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.TIX_WALLETS);
            const doc = await collection.findOne({ userId });
            if (!doc) {
                return null;
            }
            const { _id, ...rest } = doc;
            void _id;
            return rest as unknown as IUserWalletEntity;
        }, 'Error fetching wallet');
    }

    /**
     * Increments the wallet balance atomically using $inc and upsert.
     * Returns the updated wallet document.
     */
    public incrementWalletBalanceAsync(userId: string, amount: number): Promise<IUserWalletEntity> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.TIX_WALLETS);
            const now = new Date().toISOString();
            const result = await collection.findOneAndUpdate(
                { userId },
                {
                    $inc: { tixBalance: amount },
                    $set: { updatedAt: now },
                    $setOnInsert: { userId },
                },
                { upsert: true, returnDocument: 'after' }
            );
            if (!result) {
                throw new Error(`incrementWalletBalanceAsync: no document returned for userId=${userId}`);
            }
            const { _id, ...rest } = result;
            void _id;
            return rest as unknown as IUserWalletEntity;
        }, 'Error incrementing wallet balance');
    }

    /**
     * Credits Tix to a user wallet within a single MongoDB transaction.
     * Returns the updated wallet document, or null if the dedupKey already exists.
     */
    public creditTixInTransactionAsync(
        entry: Omit<ITixLedgerEntry, '_id' | 'balanceAfter'>
    ): Promise<IUserWalletEntity | null> {
        return creditTixWithClientAsync(this.client, this.db, entry);
    }

    // --- Ledger Methods ---

    /**
     * Inserts a ledger entry.
     * Returns true if inserted, false if dedupKey already exists (safe to ignore).
     */
    public insertLedgerEntryAsync(entry: Omit<ITixLedgerEntry, '_id'>): Promise<boolean> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.TIX_LEDGER);
            try {
                await collection.insertOne(entry as unknown as Document);
                return true;
            } catch (error: unknown) {
                if (typeof error === 'object' && error !== null && 'code' in error && (error as Record<string, unknown>).code === 11000) {
                    return false;
                }
                throw error;
            }
        }, 'Error inserting ledger entry');
    }

    /**
     * Fetches a single ledger entry by its dedupKey, or null if not found.
     */
    public getLedgerEntryByDedupKeyAsync(dedupKey: string): Promise<ITixLedgerEntry | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.TIX_LEDGER);
            const doc = await collection.findOne({ dedupKey });
            return doc as unknown as ITixLedgerEntry | null;
        }, 'Error fetching ledger entry by dedupKey');
    }

    /**
     * Returns ledger entries for a user, sorted by createdAt descending.
     */
    public getLedgerEntriesAsync(userId: string, limit = 20): Promise<ITixLedgerEntry[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.TIX_LEDGER);
            const docs = await collection
                .find({ userId })
                .sort({ createdAt: -1 })
                .limit(limit)
                .toArray();
            return docs as unknown as ITixLedgerEntry[];
        }, 'Error fetching ledger entries');
    }

    // --- Season History Methods ---

    /**
     * Inserts a season history snapshot for a player.
     */
    public insertSeasonHistoryAsync(entry: ISeasonHistoryEntry): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.RANK_SEASON_HISTORY);
            await collection.insertOne(entry as unknown as Document);
        }, 'Error inserting season history');
    }

    /**
     * Returns all season history entries for a given seasonId.
     */
    public getSeasonHistoryAsync(seasonId: string): Promise<ISeasonHistoryEntry[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.RANK_SEASON_HISTORY);
            const docs = await collection.find({ seasonId }).toArray();
            return docs as unknown as ISeasonHistoryEntry[];
        }, 'Error fetching season history');
    }

    /**
     * Returns true if any season history entry exists for the given seasonId.
     */
    public hasSeasonHistoryAsync(seasonId: string): Promise<boolean> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.RANK_SEASON_HISTORY);
            const count = await collection.countDocuments({ seasonId }, { limit: 1 });
            return count > 0;
        }, 'Error checking season history existence');
    }

    // --- Batch / Script Methods ---

    /**
     * Returns all player ranking documents (used by batch scripts).
     */
    public getAllPlayerRankingsAsync(): Promise<IPlayerRankingEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.PLAYER_RANKINGS);
            const docs = await collection.find({}).toArray();
            return docs as unknown as IPlayerRankingEntity[];
        }, 'Error fetching all player rankings');
    }

    /**
     * Counts ranked games played by a user within a date window.
     * Counts game records where (player1Id === userId OR player2Id === userId)
     * AND matchmakingType is in the provided list AND endedAt falls in [startDate, endDate].
     */
    public countRankedGamesByUserInWindowAsync(
        userId: string,
        startDate: Date,
        endDate: Date,
        matchmakingTypes: string[] = ['Ranked']
    ): Promise<number> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.GAME_RECORDS);
            const count = await collection.countDocuments({
                $or: [{ player1Id: userId }, { player2Id: userId }],
                matchmakingType: { $in: matchmakingTypes },
                endedAt: {
                    $gte: startDate.toISOString(),
                    $lte: endDate.toISOString(),
                },
            });
            return count;
        }, 'Error counting ranked games by user in window');
    }

    // --- Inventory (INV_userInventories, INV_grants) Methods ---

    public getInventoryAsync(userId: string): Promise<IUserInventory | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.INV_USER_INVENTORIES);
            const doc = await collection.findOne({ userId });
            return (doc as unknown as IUserInventory | null) ?? null;
        }, 'Error fetching user inventory');
    }

    public grantInventoryItemInTransactionAsync(
        grant: Omit<IInventoryGrant, '_id'>
    ): Promise<IInventoryItem | null> {
        return this.executeDbOperationAsync(
            () => grantInventoryItemWithClientAsync(this.client, this.db, grant),
            'Error granting inventory item'
        );
    }

    public equipItemAsync(userId: string, slot: Slot, itemKey: string): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.INV_USER_INVENTORIES);
            const now = new Date().toISOString();
            await collection.updateOne(
                { userId },
                {
                    $set: {
                        [`equipped.${slot}`]: itemKey,
                        updatedAt: now,
                    },
                    $setOnInsert: {
                        userId,
                        items: [],
                    },
                },
                { upsert: true }
            );
        }, 'Error equipping item');
    }

    public unequipSlotAsync(userId: string, slot: Slot): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.INV_USER_INVENTORIES);
            const now = new Date().toISOString();
            await collection.updateOne(
                { userId },
                {
                    $unset: { [`equipped.${slot}`]: '' },
                    $set: { updatedAt: now },
                }
            );
        }, 'Error unequipping slot');
    }

    public getAllUserProfilesAsync(): Promise<IUserProfileDataEntity[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.USER_PROFILES);
            const docs = await collection.find({}).toArray();
            return docs as unknown as IUserProfileDataEntity[];
        }, 'Error fetching all user profiles');
    }

    public listInventoryGrantsAsync(userId: string, limit = 100): Promise<IInventoryGrant[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.INV_GRANTS);
            const docs = await collection
                .find({ userId })
                .sort({ createdAt: -1 })
                .limit(limit)
                .toArray();
            return docs as unknown as IInventoryGrant[];
        }, 'Error listing inventory grants');
    }

    // --- Shop (SHOP_rotations, SHOP_purchases) Methods ---

    /**
     * Single “live” shop rotation at `now`: `startsAt <= now < endsAt` and `isActive`.
     *
     * **Overlapping windows:** If more than one document matches (operator mistake or
     * staggered schedules), `findOne` uses `sort: { version: -1 }`, so the row with the
     * **largest numeric `version`** wins. That tie-break is global across all
     * `rotationId`s, not per rotation. Prefer non-overlapping active intervals in ops.
     */
    public getActiveShopRotationAsync(now: Date = new Date()): Promise<IShopRotation | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);
            const isoNow = now.toISOString();
            const doc = await collection.findOne(
                {
                    startsAt: { $lte: isoNow },
                    endsAt: { $gt: isoNow },
                    isActive: true,
                },
                // Highest version wins when multiple rotations overlap in time.
                { sort: { version: -1 } }
            );
            return doc ? (doc as unknown as IShopRotation) : null;
        }, 'Error fetching active shop rotation');
    }

    public getShopRotationByIdAsync(rotationId: string, version?: number): Promise<IShopRotation | null> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);
            const doc =
                version === undefined
                    ? await collection.findOne({ rotationId }, { sort: { version: -1 } })
                    : await collection.findOne({ rotationId, version });
            return doc ? (doc as unknown as IShopRotation) : null;
        }, 'Error fetching shop rotation');
    }

    public listShopRotationsAsync(): Promise<IShopRotation[]> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);
            const docs = await collection.find({}).sort({ startsAt: -1, version: -1 })
                .toArray();
            return docs.map((d) => d as unknown as IShopRotation);
        }, 'Error listing shop rotations');
    }

    public upsertShopRotationAsync(rotation: IShopRotation): Promise<void> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);
            const { _id: _omit, ...fields } = rotation;
            void _omit;
            const now = new Date().toISOString();
            await collection.updateOne(
                { rotationId: rotation.rotationId, version: rotation.version },
                { $set: { ...fields, updatedAt: now } },
                { upsert: true }
            );
        }, 'Error upserting shop rotation');
    }

    public deleteShopRotationAsync(rotationId: string): Promise<boolean> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);
            const res = await collection.deleteMany({ rotationId });
            return res.deletedCount > 0;
        }, 'Error deleting shop rotation');
    }

    public countUserPurchasesForRotationAsync(
        userId: string,
        rotationId: string,
        rotationVersion: number
    ): Promise<Map<string, number>> {
        return this.executeDbOperationAsync(async () => {
            const collection = this.db.collection(COLLECTION_NAMES.SHOP_PURCHASES);
            const docs = await collection.find({ userId, rotationId, rotationVersion }).toArray();
            const counts = new Map<string, number>();
            for (const doc of docs as unknown as IShopPurchase[]) {
                counts.set(doc.itemKey, (counts.get(doc.itemKey) ?? 0) + 1);
            }
            return counts;
        }, 'Error counting user purchases');
    }

    public purchaseShopItemInTransactionAsync(
        params: IPurchaseParams
    ): Promise<IShopPurchase | null> {
        return this.executeDbOperationAsync(
            () => purchaseItemWithClientAsync(this.client, this.db, params),
            'Error processing shop purchase'
        );
    }

    // Clear all data (for testing purposes only)
    public clearAllDataAsync() {
        if (!this.isLocalMode) {
            throw new Error('clearAllData can only be called in local mode');
        }

        return this.executeDbOperationAsync(async () => {
            const collections = [
                COLLECTION_NAMES.USER_PROFILES,
                COLLECTION_NAMES.DECKS,
                COLLECTION_NAMES.VARIANT_CARD_PREFERENCES,
                COLLECTION_NAMES.EMAIL_WHITELIST,
            ];

            for (const collectionName of collections) {
                const collection = this.db.collection(collectionName);
                await collection.deleteMany({});
            }

            logger.info(`Cleared all data from local MongoDB database '${this.databaseName}'`);
        }, 'Error clearing local MongoDB data');
    }
}
