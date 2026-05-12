import { RankTier } from '../../../server/ranking/rankingEnums';
import type { ITierDefinition } from '../../../server/ranking/rankingEnums';
import type { IWeeklyRewardConfig, ISeasonEndRewardConfig } from '../../../server/services/MongoDBInterfaces';
import type { IRankingEntry } from '../../../server/ranking/RankingTypes';
import {
    computeMultiplier,
    computeWeeklyTix,
    computeMiWeeklyTix,
    lookupModeMultiplier,
    computeSeasonEndTix,
    applySoftReset,
    computeWeeklyCosmetics,
    computeMiWeeklyCosmetics,
    computeWeeklyCumulativeCosmetics,
    computeSeasonEndCosmetics,
} from '../../../server/ranking/RewardService';

// ---------------------------------------------------------------------------
// Toy tier progression for tests
// Tiers: InkInitiate (0): floor=0, GlimmerCaller (1): floor=160,
//        LoreSeeker (2): floor=385, IlluminaryAdept (3): floor=770,
//        MasterIllumineer (4): floor=1550
// ---------------------------------------------------------------------------

const TOY_TIER_PROGRESSION: ITierDefinition[] = [
    { tier: RankTier.InkInitiate, subTier: 1, pointsThreshold: 0, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 2, pointsThreshold: 30, winPoints: 10, lossPoints: 0, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 1, pointsThreshold: 160, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 1, pointsThreshold: 385, winPoints: 10, lossPoints: -7, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.IlluminaryAdept, subTier: 1, pointsThreshold: 770, winPoints: 10, lossPoints: -10, canDeRank: true, hasStreakBonus: false },
    { tier: RankTier.MasterIllumineer, subTier: null, pointsThreshold: 1550, winPoints: 0, lossPoints: 0, canDeRank: false, hasStreakBonus: false },
];

const TEST_WEEKLY_CONFIG: IWeeklyRewardConfig = {
    enabled: true,
    tixByTierAndSubTier: [
        { tier: 0, subTier: 1, tix: 3 },
        { tier: 0, subTier: 2, tix: 5 },
        { tier: 0, subTier: 3, tix: 7 },
        { tier: 0, subTier: 4, tix: 9 },
        { tier: 1, subTier: 1, tix: 10 },
        { tier: 1, subTier: 2, tix: 13 },
        { tier: 1, subTier: 3, tix: 16 },
        { tier: 1, subTier: 4, tix: 20 },
        { tier: 2, subTier: 1, tix: 20 },
        { tier: 2, subTier: 2, tix: 25 },
        { tier: 2, subTier: 3, tix: 30 },
        { tier: 2, subTier: 4, tix: 37 },
        { tier: 3, subTier: 1, tix: 35 },
        { tier: 3, subTier: 2, tix: 42 },
        { tier: 3, subTier: 3, tix: 50 },
        { tier: 3, subTier: 4, tix: 60 },
        { tier: 4, subTier: null, tix: 80 },
    ],
    gamesThresholds: [
        { minGames: 0, multiplier: 0 },
        { minGames: 50, multiplier: 1.0 },
        { minGames: 150, multiplier: 1.2 },
    ],
    eligibleMatchmakingTypes: ['Ranked'],
};

const TEST_SEASON_END_CONFIG: ISeasonEndRewardConfig = {
    enabled: true,
    tixByTier: { 0: 25, 1: 50, 2: 100, 3: 175, 4: 250 },
};

const TEST_WEEKLY_CONFIG_WITH_MI_TOPS: IWeeklyRewardConfig = {
    ...TEST_WEEKLY_CONFIG,
    miTopRewards: [
        { topPercent: 5, tix: 200 },
        { topPercent: 10, tix: 150 },
        { topPercent: 25, tix: 100 },
        { topPercent: 50, tix: 60 },
    ],
};

const TEST_WEEKLY_CONFIG_WITH_MODE_MULTIPLIERS: IWeeklyRewardConfig = {
    ...TEST_WEEKLY_CONFIG,
    modeMultipliers: { bestOfThree: 1.1 },
};

// ---------------------------------------------------------------------------
// computeMultiplier
// ---------------------------------------------------------------------------

describe('computeMultiplier', () => {
    const thresholds = TEST_WEEKLY_CONFIG.gamesThresholds;

    it('returns 0 for 0 games (bracket minGames=0 has multiplier 0)', () => {
        expect(computeMultiplier(0, thresholds)).toBe(0);
    });

    it('returns 0 for 49 games (below 50 bracket)', () => {
        expect(computeMultiplier(49, thresholds)).toBe(0);
    });

    it('returns 1.0 for exactly 50 games', () => {
        expect(computeMultiplier(50, thresholds)).toBe(1.0);
    });

    it('returns 1.0 for 149 games (below 150 bracket)', () => {
        expect(computeMultiplier(149, thresholds)).toBe(1.0);
    });

    it('returns 1.2 for exactly 150 games', () => {
        expect(computeMultiplier(150, thresholds)).toBe(1.2);
    });

    it('returns 1.2 for 999 games (well above 150 bracket)', () => {
        expect(computeMultiplier(999, thresholds)).toBe(1.2);
    });
});

// ---------------------------------------------------------------------------
// computeWeeklyTix
// ---------------------------------------------------------------------------

describe('computeWeeklyTix', () => {
    it('returns 3 for InkInitiate-1 with 50 games (tix=3, mult=1.0)', () => {
        expect(computeWeeklyTix(RankTier.InkInitiate, 1, 50, TEST_WEEKLY_CONFIG)).toBe(3);
    });

    it('returns 9 for InkInitiate-4 with 50 games (tix=9, mult=1.0)', () => {
        expect(computeWeeklyTix(RankTier.InkInitiate, 4, 50, TEST_WEEKLY_CONFIG)).toBe(9);
    });

    it('returns 96 for MasterIllumineer (subTier=null) with 150 games (tix=80, mult=1.2 => floor(96))', () => {
        expect(computeWeeklyTix(RankTier.MasterIllumineer, null, 150, TEST_WEEKLY_CONFIG)).toBe(96);
    });

    it('returns 0 for LoreSeeker-1 with 30 games (below 50 bracket, mult=0)', () => {
        expect(computeWeeklyTix(RankTier.LoreSeeker, 1, 30, TEST_WEEKLY_CONFIG)).toBe(0);
    });

    it('returns 0 for 0 games regardless of tier and subTier', () => {
        expect(computeWeeklyTix(RankTier.IlluminaryAdept, 2, 0, TEST_WEEKLY_CONFIG)).toBe(0);
    });

    it('returns 13 for GlimmerCaller-2 with 50 games (tix=13, mult=1.0)', () => {
        expect(computeWeeklyTix(RankTier.GlimmerCaller, 2, 50, TEST_WEEKLY_CONFIG)).toBe(13);
    });

    it('returns 0 for a (tier, subTier) combination missing from config', () => {
        expect(computeWeeklyTix(RankTier.InkInitiate, 99, 50, TEST_WEEKLY_CONFIG)).toBe(0);
    });

    it('floors fractional results (IlluminaryAdept-4: tix=60, mult=1.2 => floor(72))', () => {
        expect(computeWeeklyTix(RankTier.IlluminaryAdept, 4, 150, TEST_WEEKLY_CONFIG)).toBe(72);
    });

    it('sub-tiers within the same tier return different amounts', () => {
        const t1 = computeWeeklyTix(RankTier.GlimmerCaller, 1, 50, TEST_WEEKLY_CONFIG); // 10
        const t4 = computeWeeklyTix(RankTier.GlimmerCaller, 4, 50, TEST_WEEKLY_CONFIG); // 20
        expect(t1).toBe(10);
        expect(t4).toBe(20);
        expect(t4).toBeGreaterThan(t1);
    });
});

// ---------------------------------------------------------------------------
// computeMiWeeklyTix
// ---------------------------------------------------------------------------

describe('computeMiWeeklyTix', () => {
    // --- bucket selection ---

    it('returns top-5 tix for rank 1 of 20 players (percentile=5, <=5)', () => {
        // rank=1/20=5% exactly → top5 bucket (tix=200, mult=1.0)
        expect(computeMiWeeklyTix(1, 20, 50, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(200);
    });

    it('returns top-10 tix for rank 2 of 20 players (percentile=10, <=10 but >5)', () => {
        // rank=2/20=10% → top10 bucket (tix=150, mult=1.0)
        expect(computeMiWeeklyTix(2, 20, 50, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(150);
    });

    it('returns top-25 tix for rank 5 of 20 players (percentile=25)', () => {
        // rank=5/20=25% → top25 bucket (tix=100, mult=1.0)
        expect(computeMiWeeklyTix(5, 20, 50, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(100);
    });

    it('returns top-50 tix for rank 10 of 20 players (percentile=50)', () => {
        // rank=10/20=50% → top50 bucket (tix=60, mult=1.0)
        expect(computeMiWeeklyTix(10, 20, 50, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(60);
    });

    it('returns fallback MI tix for rank 11 of 20 players (percentile=55, outside all buckets)', () => {
        // rank=11/20=55% → no bucket → fallback computeWeeklyTix(MI, null) = 80, mult=1.0
        expect(computeMiWeeklyTix(11, 20, 50, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(80);
    });

    // --- games multiplier ---

    it('applies 1.2 multiplier for top-5 with 150 games (floor(200*1.2)=240)', () => {
        expect(computeMiWeeklyTix(1, 20, 150, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(240);
    });

    it('returns 0 for top-5 with 0 games (multiplier=0)', () => {
        expect(computeMiWeeklyTix(1, 20, 0, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(0);
    });

    it('returns 0 for top-5 with 49 games (below 50 games threshold)', () => {
        expect(computeMiWeeklyTix(1, 20, 49, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(0);
    });

    // --- fallback when no miTopRewards configured ---

    it('falls back to base MI tix when miTopRewards is absent', () => {
        // TEST_WEEKLY_CONFIG has no miTopRewards; MI base tix=80, mult=1.0
        expect(computeMiWeeklyTix(1, 20, 50, TEST_WEEKLY_CONFIG)).toBe(80);
    });

    it('falls back to base MI tix when miTopRewards is empty array', () => {
        const cfg: IWeeklyRewardConfig = { ...TEST_WEEKLY_CONFIG, miTopRewards: [] };
        expect(computeMiWeeklyTix(1, 20, 50, cfg)).toBe(80);
    });

    // --- edge case: single MI player ---

    it('single MI player (rank=1, total=1, percentile=100) falls back to base MI tix', () => {
        // 100% > 50 → no bucket matches → fallback tix=80, mult=1.0
        expect(computeMiWeeklyTix(1, 1, 50, TEST_WEEKLY_CONFIG_WITH_MI_TOPS)).toBe(80);
    });

    // --- ordering: most exclusive bucket wins ---

    it('picks top-5 not top-10 when percentile is exactly 5', () => {
        const result = computeMiWeeklyTix(1, 20, 50, TEST_WEEKLY_CONFIG_WITH_MI_TOPS);
        expect(result).toBe(200); // top-5 tix, not top-10
    });
});

// ---------------------------------------------------------------------------
// lookupModeMultiplier
// ---------------------------------------------------------------------------

describe('lookupModeMultiplier', () => {
    it('returns 1.1 for a bestOfThree ranking key', () => {
        expect(lookupModeMultiplier('Ranked:core:bestOfThree', TEST_WEEKLY_CONFIG_WITH_MODE_MULTIPLIERS)).toBe(1.1);
    });

    it('returns 1.0 for a bestOfOne ranking key (not in config)', () => {
        expect(lookupModeMultiplier('Ranked:core:bestOfOne', TEST_WEEKLY_CONFIG_WITH_MODE_MULTIPLIERS)).toBe(1.0);
    });

    it('returns 1.0 when modeMultipliers is absent from config', () => {
        expect(lookupModeMultiplier('Ranked:core:bestOfThree', TEST_WEEKLY_CONFIG)).toBe(1.0);
    });

    it('extracts mode from last segment regardless of format or matchmaking type', () => {
        expect(lookupModeMultiplier('Ranked:infinity:bestOfThree', TEST_WEEKLY_CONFIG_WITH_MODE_MULTIPLIERS)).toBe(1.1);
        expect(lookupModeMultiplier('Ranked:nextSetPreview:bestOfThree', TEST_WEEKLY_CONFIG_WITH_MODE_MULTIPLIERS)).toBe(1.1);
    });

    it('returns 1.0 for an unknown mode not present in modeMultipliers', () => {
        expect(lookupModeMultiplier('Ranked:core:bestOfFive', TEST_WEEKLY_CONFIG_WITH_MODE_MULTIPLIERS)).toBe(1.0);
    });

    it('returns 1.0 for an empty ranking key', () => {
        expect(lookupModeMultiplier('', TEST_WEEKLY_CONFIG_WITH_MODE_MULTIPLIERS)).toBe(1.0);
    });
});

// ---------------------------------------------------------------------------
// computeSeasonEndTix
// ---------------------------------------------------------------------------

describe('computeSeasonEndTix', () => {
    it('returns 25 for InkInitiate', () => {
        expect(computeSeasonEndTix(RankTier.InkInitiate, TEST_SEASON_END_CONFIG)).toBe(25);
    });

    it('returns 50 for GlimmerCaller', () => {
        expect(computeSeasonEndTix(RankTier.GlimmerCaller, TEST_SEASON_END_CONFIG)).toBe(50);
    });

    it('returns 100 for LoreSeeker', () => {
        expect(computeSeasonEndTix(RankTier.LoreSeeker, TEST_SEASON_END_CONFIG)).toBe(100);
    });

    it('returns 175 for IlluminaryAdept', () => {
        expect(computeSeasonEndTix(RankTier.IlluminaryAdept, TEST_SEASON_END_CONFIG)).toBe(175);
    });

    it('returns 250 for MasterIllumineer', () => {
        expect(computeSeasonEndTix(RankTier.MasterIllumineer, TEST_SEASON_END_CONFIG)).toBe(250);
    });

    it('returns 0 for a tier missing from config', () => {
        const sparseConfig: ISeasonEndRewardConfig = { enabled: true, tixByTier: { 4: 250 } };
        expect(computeSeasonEndTix(RankTier.InkInitiate, sparseConfig)).toBe(0);
    });
});

// ---------------------------------------------------------------------------
// applySoftReset
// ---------------------------------------------------------------------------

describe('applySoftReset', () => {
    const defaultMmr = { rating: 1000, rd: 350, vol: 0.06 };

    it('drops MasterIllumineer (tier4, pts=1800) to IlluminaryAdept, pts=770, subTier=1, streak=0, isMI=false', () => {
        const entry: IRankingEntry = {
            mmr: defaultMmr,
            points: 1800,
            tier: RankTier.MasterIllumineer,
            subTier: null,
            winStreak: 5,
            isMasterIllumineer: true,
        };

        const result = applySoftReset(entry, TOY_TIER_PROGRESSION);

        expect(result.tier).toBe(RankTier.IlluminaryAdept);
        expect(result.points).toBe(770);
        expect(result.subTier).toBe(1);
        expect(result.winStreak).toBe(0);
        expect(result.isMasterIllumineer).toBe(false);
        expect(result.mmr).toBe(defaultMmr);
    });

    it('drops GlimmerCaller (tier1) to InkInitiate, pts=0', () => {
        const entry: IRankingEntry = {
            mmr: defaultMmr,
            points: 200,
            tier: RankTier.GlimmerCaller,
            subTier: 2,
            winStreak: 3,
            isMasterIllumineer: false,
        };

        const result = applySoftReset(entry, TOY_TIER_PROGRESSION);

        expect(result.tier).toBe(RankTier.InkInitiate);
        expect(result.points).toBe(0);
        expect(result.subTier).toBe(1);
        expect(result.winStreak).toBe(0);
        expect(result.isMasterIllumineer).toBe(false);
    });

    it('InkInitiate stays at InkInitiate, pts=0 (cannot go below floor)', () => {
        const entry: IRankingEntry = {
            mmr: defaultMmr,
            points: 50,
            tier: RankTier.InkInitiate,
            subTier: 2,
            winStreak: 1,
            isMasterIllumineer: false,
        };

        const result = applySoftReset(entry, TOY_TIER_PROGRESSION);

        expect(result.tier).toBe(RankTier.InkInitiate);
        expect(result.points).toBe(0);
        expect(result.subTier).toBe(1);
        expect(result.winStreak).toBe(0);
    });

    it('mmr object is the same reference as the input mmr', () => {
        const mmr = { rating: 1500, rd: 200, vol: 0.05 };
        const entry: IRankingEntry = {
            mmr,
            points: 1800,
            tier: RankTier.MasterIllumineer,
            subTier: null,
            winStreak: 0,
            isMasterIllumineer: true,
        };

        const result = applySoftReset(entry, TOY_TIER_PROGRESSION);

        expect(result.mmr).toBe(mmr);
    });

    it('clears peak fields on soft reset', () => {
        const mmr = { rating: 1200, rd: 200, vol: 0.06 };
        const entry: IRankingEntry = {
            mmr,
            points: 1300,
            tier: RankTier.IlluminaryAdept,
            subTier: 4,
            winStreak: 3,
            isMasterIllumineer: false,
            peakPoints: 1350,
            peakTier: RankTier.IlluminaryAdept,
            peakSubTier: 4,
            peakMmrRating: 1250,
        };

        const result = applySoftReset(entry, TOY_TIER_PROGRESSION);

        expect(result.peakPoints).toBeUndefined();
        expect(result.peakTier).toBeUndefined();
        expect(result.peakSubTier).toBeUndefined();
        expect(result.peakMmrRating).toBeUndefined();
    });

    it('clears peak fields even when entry has no prior peak', () => {
        const entry: IRankingEntry = {
            mmr: { rating: 1000, rd: 350, vol: 0.06 },
            points: 200,
            tier: RankTier.GlimmerCaller,
            subTier: 2,
            winStreak: 0,
            isMasterIllumineer: false,
            // No peak fields
        };

        const result = applySoftReset(entry, TOY_TIER_PROGRESSION);

        expect(result.peakPoints).toBeUndefined();
        expect(result.peakTier).toBeUndefined();
        expect(result.peakSubTier).toBeUndefined();
        expect(result.peakMmrRating).toBeUndefined();
    });

    it('does not mutate the original entry', () => {
        const entry: IRankingEntry = {
            mmr: defaultMmr,
            points: 1800,
            tier: RankTier.MasterIllumineer,
            subTier: null,
            winStreak: 5,
            isMasterIllumineer: true,
        };

        const entryCopy = { ...entry };
        applySoftReset(entry, TOY_TIER_PROGRESSION);

        expect(entry.points).toBe(entryCopy.points);
        expect(entry.tier).toBe(entryCopy.tier);
        expect(entry.winStreak).toBe(entryCopy.winStreak);
        expect(entry.isMasterIllumineer).toBe(entryCopy.isMasterIllumineer);
    });
});

// ---------------------------------------------------------------------------
// computeWeeklyCosmetics (PR5)
// ---------------------------------------------------------------------------

describe('computeWeeklyCosmetics', () => {
    it('CWC-1: returns [] when config has no cosmeticsByTierAndSubTier', () => {
        const config: IWeeklyRewardConfig = { ...TEST_WEEKLY_CONFIG };
        expect(computeWeeklyCosmetics(RankTier.GlimmerCaller, 1, config)).toEqual([]);
    });

    it('CWC-2: returns matching itemKeys for tier + subTier', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            cosmeticsByTierAndSubTier: [
                { tier: 1, subTier: 1, itemKeys: ['avatar.glimmer.001'] },
                { tier: 2, subTier: 3, itemKeys: ['avatar.lore.003', 'cardback.lore'] },
            ],
        };
        expect(computeWeeklyCosmetics(RankTier.GlimmerCaller, 1, config)).toEqual(['avatar.glimmer.001']);
        expect(computeWeeklyCosmetics(RankTier.LoreSeeker, 3, config)).toEqual(['avatar.lore.003', 'cardback.lore']);
    });

    it('CWC-3: returns [] when no entry matches the tier + subTier', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            cosmeticsByTierAndSubTier: [{ tier: 1, subTier: 1, itemKeys: ['x'] }],
        };
        expect(computeWeeklyCosmetics(RankTier.GlimmerCaller, 4, config)).toEqual([]);
        expect(computeWeeklyCosmetics(RankTier.LoreSeeker, 1, config)).toEqual([]);
    });

    it('CWC-4: handles MasterIllumineer with subTier=null', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            cosmeticsByTierAndSubTier: [{ tier: 4, subTier: null, itemKeys: ['avatar.master.001'] }],
        };
        expect(computeWeeklyCosmetics(RankTier.MasterIllumineer, null, config)).toEqual(['avatar.master.001']);
    });
});

// ---------------------------------------------------------------------------
// computeMiWeeklyCosmetics (PR5)
// ---------------------------------------------------------------------------

describe('computeMiWeeklyCosmetics', () => {
    it('CMC-1: falls back to base MI cosmetics when miCosmetics is absent', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            cosmeticsByTierAndSubTier: [{ tier: 4, subTier: null, itemKeys: ['avatar.master.base'] }],
        };
        expect(computeMiWeeklyCosmetics(50, 100, config)).toEqual(['avatar.master.base']);
    });

    it('CMC-2: falls back to base MI cosmetics when miCosmetics is empty', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            cosmeticsByTierAndSubTier: [{ tier: 4, subTier: null, itemKeys: ['avatar.master.base'] }],
            miCosmetics: [],
        };
        expect(computeMiWeeklyCosmetics(50, 100, config)).toEqual(['avatar.master.base']);
    });

    it('CMC-3: picks the most exclusive matching bucket (top-5%)', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            miCosmetics: [
                { topPercent: 5, itemKeys: ['avatar.master.top5'] },
                { topPercent: 25, itemKeys: ['avatar.master.top25'] },
                { topPercent: 50, itemKeys: ['avatar.master.top50'] },
            ],
        };
        // rank=2, total=100 → percentile=2 → matches first bucket (top 5)
        expect(computeMiWeeklyCosmetics(2, 100, config)).toEqual(['avatar.master.top5']);
    });

    it('CMC-4: picks top-25 when percentile exceeds top-5 but not top-25', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            miCosmetics: [
                { topPercent: 5, itemKeys: ['top5'] },
                { topPercent: 25, itemKeys: ['top25'] },
            ],
        };
        // rank=15, total=100 → percentile=15 → fails top-5, matches top-25
        expect(computeMiWeeklyCosmetics(15, 100, config)).toEqual(['top25']);
    });

    it('CMC-5: falls back to base MI cosmetics when no bucket matches', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            cosmeticsByTierAndSubTier: [{ tier: 4, subTier: null, itemKeys: ['base'] }],
            miCosmetics: [
                { topPercent: 5, itemKeys: ['top5'] },
                { topPercent: 25, itemKeys: ['top25'] },
            ],
        };
        // rank=80, total=100 → percentile=80 → no bucket matches → fallback
        expect(computeMiWeeklyCosmetics(80, 100, config)).toEqual(['base']);
    });

    it('CMC-6: input miCosmetics array is not mutated by sort', () => {
        const miCosmetics = [
            { topPercent: 25, itemKeys: ['top25'] },
            { topPercent: 5, itemKeys: ['top5'] },
        ];
        const before = JSON.stringify(miCosmetics);
        const config: IWeeklyRewardConfig = { ...TEST_WEEKLY_CONFIG, miCosmetics };
        computeMiWeeklyCosmetics(2, 100, config);
        expect(JSON.stringify(miCosmetics)).toBe(before);
    });
});

// ---------------------------------------------------------------------------
// computeWeeklyCumulativeCosmetics
// ---------------------------------------------------------------------------

describe('computeWeeklyCumulativeCosmetics', () => {
    const CUMULATIVE_CONFIG: IWeeklyRewardConfig = {
        ...TEST_WEEKLY_CONFIG,
        cosmeticsByTierAndSubTier: [
            { tier: 0, subTier: 1, itemKeys: ['ink.1'] },
            { tier: 0, subTier: 2, itemKeys: ['ink.2'] },
            { tier: 1, subTier: 1, itemKeys: ['glimmer.1'] },
            { tier: 1, subTier: 2, itemKeys: ['glimmer.2'] },
            { tier: 2, subTier: 3, itemKeys: ['lore.3'] },
            { tier: 4, subTier: null, itemKeys: ['master.base'] },
        ],
    };

    it('CWCC-1: returns [] when config has no cosmeticsByTierAndSubTier and player is not MI', () => {
        const config: IWeeklyRewardConfig = { ...TEST_WEEKLY_CONFIG };
        expect(computeWeeklyCumulativeCosmetics(RankTier.GlimmerCaller, 2, undefined, config)).toEqual([]);
    });

    it('CWCC-2: non-MI player gets every (tier, subTier) bucket at or below their rank', () => {
        const result = computeWeeklyCumulativeCosmetics(RankTier.GlimmerCaller, 2, undefined, CUMULATIVE_CONFIG);
        expect(result).toEqual(['ink.1', 'ink.2', 'glimmer.1', 'glimmer.2']);
    });

    it('CWCC-3: non-MI player excludes higher subTiers within the same tier', () => {
        const result = computeWeeklyCumulativeCosmetics(RankTier.GlimmerCaller, 1, undefined, CUMULATIVE_CONFIG);
        expect(result).toEqual(['ink.1', 'ink.2', 'glimmer.1']);
    });

    it('CWCC-4: non-MI player at higher tier still excludes the MI tier row', () => {
        const result = computeWeeklyCumulativeCosmetics(RankTier.LoreSeeker, 3, undefined, CUMULATIVE_CONFIG);
        expect(result).toEqual(['ink.1', 'ink.2', 'glimmer.1', 'glimmer.2', 'lore.3']);
    });

    it('CWCC-5: MI player without rank info gets every lower-tier bucket plus MI tier fallback', () => {
        const result = computeWeeklyCumulativeCosmetics(RankTier.MasterIllumineer, null, undefined, CUMULATIVE_CONFIG);
        expect(result).toEqual(['ink.1', 'ink.2', 'glimmer.1', 'glimmer.2', 'lore.3', 'master.base']);
    });

    it('CWCC-6: MI player with rank info uses the matching MI bucket on top of lower tiers', () => {
        const config: IWeeklyRewardConfig = {
            ...CUMULATIVE_CONFIG,
            miCosmetics: [
                { topPercent: 5, itemKeys: ['master.top5'] },
                { topPercent: 25, itemKeys: ['master.top25'] },
            ],
        };
        const result = computeWeeklyCumulativeCosmetics(RankTier.MasterIllumineer, null, { rank: 2, total: 100 }, config);
        expect(result).toEqual(['ink.1', 'ink.2', 'glimmer.1', 'glimmer.2', 'lore.3', 'master.top5']);
    });

    it('CWCC-7: dedupes itemKeys when the same key appears in multiple buckets', () => {
        const config: IWeeklyRewardConfig = {
            ...TEST_WEEKLY_CONFIG,
            cosmeticsByTierAndSubTier: [
                { tier: 0, subTier: 1, itemKeys: ['shared'] },
                { tier: 1, subTier: 1, itemKeys: ['shared', 'glimmer.1'] },
            ],
        };
        const result = computeWeeklyCumulativeCosmetics(RankTier.GlimmerCaller, 1, undefined, config);
        expect(result).toEqual(['shared', 'glimmer.1']);
    });
});

// ---------------------------------------------------------------------------
// computeSeasonEndCosmetics (PR5)
// ---------------------------------------------------------------------------

describe('computeSeasonEndCosmetics', () => {
    const baseSeasonConfig: ISeasonEndRewardConfig = {
        enabled: true,
        tixByTier: { 0: 50, 1: 100, 2: 200, 3: 400, 4: 800 },
    };

    it('CSC-1: returns [] when config has no cosmeticsByTier', () => {
        expect(computeSeasonEndCosmetics(RankTier.GlimmerCaller, baseSeasonConfig)).toEqual([]);
    });

    it('CSC-2: returns matching itemKeys for tier', () => {
        const config: ISeasonEndRewardConfig = {
            ...baseSeasonConfig,
            cosmeticsByTier: {
                0: ['ink.001'],
                4: ['master.banner', 'master.title'],
            },
        };
        expect(computeSeasonEndCosmetics(RankTier.InkInitiate, config)).toEqual(['ink.001']);
        expect(computeSeasonEndCosmetics(RankTier.MasterIllumineer, config)).toEqual(['master.banner', 'master.title']);
    });

    it('CSC-3: returns [] when tier missing from config', () => {
        const config: ISeasonEndRewardConfig = {
            ...baseSeasonConfig,
            cosmeticsByTier: { 0: ['ink.001'] },
        };
        expect(computeSeasonEndCosmetics(RankTier.GlimmerCaller, config)).toEqual([]);
    });
});
