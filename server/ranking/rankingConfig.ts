import { logger } from '../logger';
import { getMongoDbServiceAsync } from '../services/MongoDBService';
import { RankTier } from './rankingEnums';
import type { ITierDefinition, IStreakBonus } from './rankingEnums';

type MongoService = NonNullable<Awaited<ReturnType<typeof getMongoDbServiceAsync>>>;

// ---------------------------------------------------------------------------
// Hardcoded defaults (source of truth for initial DB seeding and fallback)
// Kept inline to avoid circular import with RankingTypes.ts
// ---------------------------------------------------------------------------

const DEFAULT_TIER_PROGRESSION: ITierDefinition[] = [
    { tier: RankTier.InkInitiate,      subTier: 1,    pointsThreshold: 0,    winPoints: 10, lossPoints: 0,   canDeRank: false, hasStreakBonus: true  },
    { tier: RankTier.InkInitiate,      subTier: 2,    pointsThreshold: 30,   winPoints: 10, lossPoints: 0,   canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.InkInitiate,      subTier: 3,    pointsThreshold: 60,   winPoints: 10, lossPoints: 0,   canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.InkInitiate,      subTier: 4,    pointsThreshold: 110,  winPoints: 10, lossPoints: 0,   canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.GlimmerCaller,    subTier: 1,    pointsThreshold: 160,  winPoints: 10, lossPoints: -5,  canDeRank: false, hasStreakBonus: true  },
    { tier: RankTier.GlimmerCaller,    subTier: 2,    pointsThreshold: 210,  winPoints: 10, lossPoints: -5,  canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.GlimmerCaller,    subTier: 3,    pointsThreshold: 260,  winPoints: 10, lossPoints: -5,  canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.GlimmerCaller,    subTier: 4,    pointsThreshold: 320,  winPoints: 10, lossPoints: -5,  canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.LoreSeeker,       subTier: 1,    pointsThreshold: 385,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.LoreSeeker,       subTier: 2,    pointsThreshold: 455,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.LoreSeeker,       subTier: 3,    pointsThreshold: 530,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.LoreSeeker,       subTier: 4,    pointsThreshold: 650,  winPoints: 10, lossPoints: -7,  canDeRank: true,  hasStreakBonus: true  },
    { tier: RankTier.IlluminaryAdept,  subTier: 1,    pointsThreshold: 770,  winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept,  subTier: 2,    pointsThreshold: 920,  winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept,  subTier: 3,    pointsThreshold: 1070, winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
    { tier: RankTier.IlluminaryAdept,  subTier: 4,    pointsThreshold: 1300, winPoints: 10, lossPoints: -10, canDeRank: true,  hasStreakBonus: false },
    { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1550, winPoints: 0,  lossPoints: 0,   canDeRank: false, hasStreakBonus: false },
];

const DEFAULT_STREAK_BONUSES: IStreakBonus[] = [
    { consecutiveWins: 2, bonusPoints: 3  },
    { consecutiveWins: 3, bonusPoints: 6  },
    { consecutiveWins: 4, bonusPoints: 9  },
    { consecutiveWins: 5, bonusPoints: 12 },
];

// ---------------------------------------------------------------------------
// Module-level in-memory cache
// ---------------------------------------------------------------------------

let _tierProgression: ITierDefinition[] = [...DEFAULT_TIER_PROGRESSION];
let _streakBonuses: IStreakBonus[] = [...DEFAULT_STREAK_BONUSES];
let _version: number = 1;
let _loaded = false;

// ---------------------------------------------------------------------------
// Public accessors
// ---------------------------------------------------------------------------

export function getRankingConfig(): { tierProgression: ITierDefinition[]; streakBonuses: IStreakBonus[]; version: number } {
    return { tierProgression: _tierProgression, streakBonuses: _streakBonuses, version: _version };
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
            // Seed defaults on first run
            await mongoService.insertRankingConfigAsync({
                version: 1,
                createdAt: new Date(),
                isActive: true,
                RANK_tierProgression: [...DEFAULT_TIER_PROGRESSION],
                RANK_streakBonuses: [...DEFAULT_STREAK_BONUSES],
            });
            doc = await mongoService.getRankingConfigAsync();
        }

        if (doc) {
            _tierProgression = doc.RANK_tierProgression;
            _streakBonuses = doc.RANK_streakBonuses;
            _version = doc.version;
        } else {
            // Fallback to module defaults if something went wrong
            _tierProgression = [...DEFAULT_TIER_PROGRESSION];
            _streakBonuses = [...DEFAULT_STREAK_BONUSES];
            _version = 1;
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
 */
export async function reloadRankingConfigFromDb(mongoService: MongoService): Promise<void> {
    try {
        const doc = await mongoService.getRankingConfigAsync();

        if (!doc) {
            logger.warn('rankingConfig: no active config found on reload; cache unchanged');
            return;
        }

        _tierProgression = doc.RANK_tierProgression;
        _streakBonuses = doc.RANK_streakBonuses;
        _version = doc.version;
        _loaded = true;
        logger.info('rankingConfig: reloaded from database', { version: doc.version });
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
export function setRankingConfigForTesting(config: { tierProgression: ITierDefinition[]; streakBonuses: IStreakBonus[]; version?: number }): void {
    _tierProgression = config.tierProgression;
    _streakBonuses = config.streakBonuses;
    _version = config.version ?? 1;
    _loaded = true;
}

export { _loaded as isRankingConfigLoaded };
