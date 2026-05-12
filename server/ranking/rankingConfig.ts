import { logger } from '../logger';
import type { getMongoDbServiceAsync } from '../services/MongoDBService';
import { RankTier } from './rankingEnums';
import type { ITierDefinition, IStreakBonus } from './rankingEnums';
import type { IWeeklyRewardConfig, ISeasonConfig } from '../services/MongoDBInterfaces';

type MongoService = NonNullable<Awaited<ReturnType<typeof getMongoDbServiceAsync>>>;

// ---------------------------------------------------------------------------
// Hardcoded defaults (source of truth for initial DB seeding and fallback)
// Kept inline to avoid circular import with RankingTypes.ts
// ---------------------------------------------------------------------------

const DEFAULT_TIER_PROGRESSION: ITierDefinition[] = [
    { tier: RankTier.InkInitiate, subTier: 1, pointsThreshold: 0, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 2, pointsThreshold: 30, winPoints: 10, lossPoints: 0, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 3, pointsThreshold: 60, winPoints: 10, lossPoints: 0, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 4, pointsThreshold: 110, winPoints: 10, lossPoints: 0, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 1, pointsThreshold: 160, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 2, pointsThreshold: 210, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 3, pointsThreshold: 260, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 4, pointsThreshold: 320, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 1, pointsThreshold: 385, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 2, pointsThreshold: 455, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 3, pointsThreshold: 530, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 4, pointsThreshold: 650, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.IlluminaryAdept, subTier: 1, pointsThreshold: 770, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 2, pointsThreshold: 920, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 3, pointsThreshold: 1070, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept, subTier: 4, pointsThreshold: 1300, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1550, winPoints: 0, lossPoints: 0, canDeRank: false, hasStreakBonus: false },
];

const DEFAULT_STREAK_BONUSES: IStreakBonus[] = [
    { consecutiveWins: 2, bonusPoints: 3 },
    { consecutiveWins: 3, bonusPoints: 6 },
    { consecutiveWins: 4, bonusPoints: 9 },
    { consecutiveWins: 5, bonusPoints: 12 },
];

const DEFAULT_WEEKLY_REWARD_CONFIG: IWeeklyRewardConfig = {
    enabled: true,
    tixByTierAndSubTier: [
        { tier: 0, subTier: 1, tix: 4 },
        { tier: 0, subTier: 2, tix: 6 },
        { tier: 0, subTier: 3, tix: 8 },
        { tier: 0, subTier: 4, tix: 11 },
        { tier: 1, subTier: 1, tix: 13 },
        { tier: 1, subTier: 2, tix: 17 },
        { tier: 1, subTier: 3, tix: 21 },
        { tier: 1, subTier: 4, tix: 26 },
        { tier: 2, subTier: 1, tix: 30 },
        { tier: 2, subTier: 2, tix: 38 },
        { tier: 2, subTier: 3, tix: 48 },
        { tier: 2, subTier: 4, tix: 60 },
        { tier: 3, subTier: 1, tix: 70 },
        { tier: 3, subTier: 2, tix: 85 },
        { tier: 3, subTier: 3, tix: 102 },
        { tier: 3, subTier: 4, tix: 120 },
        { tier: 4, subTier: null, tix: 155 },
    ],
    gamesThresholds: [
        { minGames: 0, multiplier: 0 },
        { minGames: 50, multiplier: 1.0 },
        { minGames: 60, multiplier: 1.02 },
        { minGames: 70, multiplier: 1.04 },
        { minGames: 80, multiplier: 1.06 },
        { minGames: 90, multiplier: 1.08 },
        { minGames: 100, multiplier: 1.1 },
        { minGames: 110, multiplier: 1.12 },
        { minGames: 120, multiplier: 1.14 },
        { minGames: 130, multiplier: 1.16 },
        { minGames: 140, multiplier: 1.18 },
        { minGames: 150, multiplier: 1.2 },
    ],
    eligibleMatchmakingTypes: ['Ranked'],
    modeMultipliers: { bestOfThree: 1.1 },
    miTopRewards: [
        { topPercent: 5, tix: 800 },
        { topPercent: 10, tix: 600 },
        { topPercent: 25, tix: 450 },
        { topPercent: 50, tix: 350 },
    ],
};

const DEFAULT_SEASON_CONFIG: ISeasonConfig = {
    endReward: {
        enabled: true,
        tixByTier: { 0: 35, 1: 70, 2: 130, 3: 220, 4: 380 },
    },
};

/** Fresh dates — used for module defaults, DB seed when RANK_rankingConfig is absent, and test harness fallbacks. */
function createDefaultRankingValidFrom(): Date {
    return new Date(2026, 5, 18, 2); // 2026-05-18 02:00 local
}
function createDefaultRankingValidTo(): Date {
    return new Date(2026, 7, 13, 2); // 2026-07-13 02:00 local
}
const DEFAULT_RANKING_SET_ID = 'set12';

// ---------------------------------------------------------------------------
// Module-level in-memory cache
// ---------------------------------------------------------------------------

let _tierProgression: ITierDefinition[] = [...DEFAULT_TIER_PROGRESSION];
let _streakBonuses: IStreakBonus[] = [...DEFAULT_STREAK_BONUSES];
let _weeklyRewardConfig: IWeeklyRewardConfig | undefined = { ...DEFAULT_WEEKLY_REWARD_CONFIG };
let _seasonConfig: ISeasonConfig | undefined = { ...DEFAULT_SEASON_CONFIG };
let _version = 1;
let _isActive = true;
let _validFrom: Date = createDefaultRankingValidFrom();
let _validTo: Date = createDefaultRankingValidTo();
let _setId = DEFAULT_RANKING_SET_ID;
let _loaded = false;

// ---------------------------------------------------------------------------
// Public accessors
// ---------------------------------------------------------------------------

export function getRankingConfig(): {
    tierProgression: ITierDefinition[];
    streakBonuses: IStreakBonus[];
    weeklyRewardConfig: IWeeklyRewardConfig | undefined;
    seasonConfig: ISeasonConfig | undefined;
    version: number;
    isActive: boolean;
    validFrom: Date;
    validTo: Date;
    setId: string;
    rankingConfigId: string;
} {
    return {
        tierProgression: _tierProgression,
        streakBonuses: _streakBonuses,
        weeklyRewardConfig: _weeklyRewardConfig,
        seasonConfig: _seasonConfig,
        version: _version,
        isActive: _isActive,
        validFrom: _validFrom,
        validTo: _validTo,
        setId: _setId,
        rankingConfigId: `${_setId}:v${_version}`,
    };
}

/**
 * Loads the active ranking config from DB.
 * If no document exists, seeds defaults (version 1, isActive true) and loads from them.
 * Idempotent — safe to call on every startup.
 */
export async function loadRankingConfigFromDb(mongoService: MongoService): Promise<void> {
    try {
        let doc = await mongoService.getRankingConfigAsync();

        if (!doc) {
            // No active config — check whether any config exists at all
            const anyDoc = await mongoService.getLatestRankingConfigAsync();

            if (anyDoc) {
                // A config exists but isActive=false — load it as-is, do NOT seed a new one
                _tierProgression = anyDoc.RANK_tierProgression;
                _streakBonuses = anyDoc.RANK_streakBonuses;
                _weeklyRewardConfig = anyDoc.weeklyRewardConfig;
                _seasonConfig = anyDoc.seasonConfig;
                _version = anyDoc.version;
                _isActive = anyDoc.isActive;
                _validFrom = anyDoc.validFrom;
                _validTo = anyDoc.validTo;
                _setId = anyDoc.setId;
                _loaded = true;
                logger.info('rankingConfig: loaded inactive config from database', { version: anyDoc.version, isActive: false });
                return;
            }

            // Truly no config at all — seed defaults on first run
            await mongoService.insertRankingConfigAsync({
                version: 1,
                createdAt: new Date(),
                isActive: false,
                validFrom: createDefaultRankingValidFrom(),
                validTo: createDefaultRankingValidTo(),
                setId: DEFAULT_RANKING_SET_ID,
                RANK_tierProgression: [...DEFAULT_TIER_PROGRESSION],
                RANK_streakBonuses: [...DEFAULT_STREAK_BONUSES],
                weeklyRewardConfig: { ...DEFAULT_WEEKLY_REWARD_CONFIG },
                seasonConfig: { ...DEFAULT_SEASON_CONFIG },
            });
            doc = await mongoService.getRankingConfigAsync();
        }

        if (doc) {
            _tierProgression = doc.RANK_tierProgression;
            _streakBonuses = doc.RANK_streakBonuses;
            _weeklyRewardConfig = doc.weeklyRewardConfig;
            _seasonConfig = doc.seasonConfig;
            _version = doc.version;
            _isActive = doc.isActive;
            _validFrom = doc.validFrom;
            _validTo = doc.validTo;
            _setId = doc.setId;
        } else {
            // Fallback to module defaults if something went wrong
            _tierProgression = [...DEFAULT_TIER_PROGRESSION];
            _streakBonuses = [...DEFAULT_STREAK_BONUSES];
            _weeklyRewardConfig = { ...DEFAULT_WEEKLY_REWARD_CONFIG };
            _seasonConfig = { ...DEFAULT_SEASON_CONFIG };
            _version = 1;
            _isActive = false;
            _validFrom = createDefaultRankingValidFrom();
            _validTo = createDefaultRankingValidTo();
            _setId = DEFAULT_RANKING_SET_ID;
        }

        _loaded = true;
        logger.info('rankingConfig: loaded from database', { version: doc?.version ?? 1 });
    } catch (error) {
        logger.warn('rankingConfig: failed to load from database; using defaults', {
            error: { message: (error as Error).message, stack: (error as Error).stack },
        });
    }
}

/**
 * Re-queries the current active ranking config document and refreshes the
 * in-memory cache. Does not insert a new versioned document.
 * If no document with isActive=true exists, the cache is left unchanged.
 */
export async function reloadRankingConfigFromDb(mongoService: MongoService): Promise<void> {
    try {
        const doc = await mongoService.getRankingConfigAsync();

        if (!doc) {
            // No active config — fall back to the latest (may be isActive=false)
            const anyDoc = await mongoService.getLatestRankingConfigAsync();
            if (!anyDoc) {
                logger.warn('rankingConfig: no config found on reload; cache unchanged');
                return;
            }
            _tierProgression = anyDoc.RANK_tierProgression;
            _streakBonuses = anyDoc.RANK_streakBonuses;
            _weeklyRewardConfig = anyDoc.weeklyRewardConfig;
            _seasonConfig = anyDoc.seasonConfig;
            _version = anyDoc.version;
            _isActive = anyDoc.isActive;
            _validFrom = anyDoc.validFrom;
            _validTo = anyDoc.validTo;
            _setId = anyDoc.setId;
            _loaded = true;
            logger.info('rankingConfig: reloaded inactive config from database', { version: anyDoc.version, isActive: anyDoc.isActive });
            return;
        }

        _tierProgression = doc.RANK_tierProgression;
        _streakBonuses = doc.RANK_streakBonuses;
        _weeklyRewardConfig = doc.weeklyRewardConfig;
        _seasonConfig = doc.seasonConfig;
        _version = doc.version;
        _isActive = doc.isActive;
        _validFrom = doc.validFrom;
        _validTo = doc.validTo;
        _setId = doc.setId;
        _loaded = true;
        logger.info('rankingConfig: reloaded from database', { version: doc.version, isActive: doc.isActive });
    } catch (error) {
        logger.warn('rankingConfig: failed to reload from database', {
            error: { message: (error as Error).message, stack: (error as Error).stack },
        });
        throw error;
    }
}

/**
 * For test harness only — bypasses DB and sets the in-memory cache directly.
 */
export function setRankingConfigForTesting(config: {
    tierProgression: ITierDefinition[];
    streakBonuses: IStreakBonus[];
    weeklyRewardConfig?: IWeeklyRewardConfig;
    seasonConfig?: ISeasonConfig;
    version?: number;
    isActive?: boolean;
    validFrom?: Date;
    validTo?: Date;
    setId?: string;
}): void {
    _tierProgression = config.tierProgression;
    _streakBonuses = config.streakBonuses;
    _weeklyRewardConfig = config.weeklyRewardConfig;
    _seasonConfig = config.seasonConfig;
    _version = config.version ?? 1;
    _isActive = config.isActive ?? true;
    _validFrom = config.validFrom ?? createDefaultRankingValidFrom();
    _validTo = config.validTo ?? createDefaultRankingValidTo();
    _setId = config.setId ?? DEFAULT_RANKING_SET_ID;
    _loaded = true;
}

export { _loaded as isRankingConfigLoaded };
