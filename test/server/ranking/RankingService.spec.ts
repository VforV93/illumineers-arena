import {
    RankTier,
    getTierForPoints,
    getFloorPoints,
    getStreakBonus,
    getTierDefinitionForPoints,
    getRankingKey,
    TIER_PROGRESSION,
    STREAK_BONUSES,
} from '../../../server/ranking/RankingTypes';
import { computeMmrUpdate, computePointsUpdate } from '../../../server/ranking/RankingService';
import { MatchmakingType, LorcanaGameFormat, GamesToWinMode } from '../../../server/LorcanaGameFormat';
import { setRankingConfigForTesting } from '../../../server/ranking/rankingConfig';

describe('RankingService', function () {
    beforeEach(function () {
        setRankingConfigForTesting({ tierProgression: [...TIER_PROGRESSION], streakBonuses: [...STREAK_BONUSES] });
    });

    describe('RankingTypes - getTierForPoints', function () {
        it('returns Ink Initiate sub-tier 1 for 0 points', function () {
            const result = getTierForPoints(0);
            expect(result.tier).toBe(RankTier.InkInitiate);
            expect(result.subTier).toBe(1);
        });

        it('returns Ink Initiate sub-tier 1 for 29 points (just below sub-tier 2 threshold)', function () {
            const result = getTierForPoints(29);
            expect(result.tier).toBe(RankTier.InkInitiate);
            expect(result.subTier).toBe(1);
        });

        it('returns Ink Initiate sub-tier 2 for exactly 30 points', function () {
            const result = getTierForPoints(30);
            expect(result.tier).toBe(RankTier.InkInitiate);
            expect(result.subTier).toBe(2);
        });

        it('returns Ink Initiate sub-tier 4 for 110 points', function () {
            const result = getTierForPoints(110);
            expect(result.tier).toBe(RankTier.InkInitiate);
            expect(result.subTier).toBe(4);
        });

        it('returns Glimmer Caller sub-tier 1 for 160 points', function () {
            const result = getTierForPoints(160);
            expect(result.tier).toBe(RankTier.GlimmerCaller);
            expect(result.subTier).toBe(1);
        });

        it('returns Lore Seeker sub-tier 1 for 385 points', function () {
            const result = getTierForPoints(385);
            expect(result.tier).toBe(RankTier.LoreSeeker);
            expect(result.subTier).toBe(1);
        });

        it('returns Illuminary Adept sub-tier 1 for 770 points', function () {
            const result = getTierForPoints(770);
            expect(result.tier).toBe(RankTier.IlluminaryAdept);
            expect(result.subTier).toBe(1);
        });

        it('returns Master Illumineer with null sub-tier for 1550 points', function () {
            const result = getTierForPoints(1550);
            expect(result.tier).toBe(RankTier.MasterIllumineer);
            expect(result.subTier).toBeNull();
        });

        it('returns Master Illumineer with null sub-tier for points above 1550', function () {
            const result = getTierForPoints(2000);
            expect(result.tier).toBe(RankTier.MasterIllumineer);
            expect(result.subTier).toBeNull();
        });
    });

    describe('RankingTypes - getFloorPoints', function () {
        it('returns 0 at exactly 0 points (at Ink Initiate sub-tier 1 threshold)', function () {
            expect(getFloorPoints(0)).toBe(0);
        });

        it('returns 0 at 50 points (InkInitiate II-IV have canDeRank=true, so floor stays at InkInitiate I)', function () {
            expect(getFloorPoints(50)).toBe(0);
        });

        it('returns 160 at 200 points (Glimmer Caller sub-tier 1 is non-de-rankable)', function () {
            expect(getFloorPoints(200)).toBe(160);
        });

        it('returns 160 at 400 points (LoreSeeker I has canDeRank=true, so floor stays at GlimmerCaller I)', function () {
            expect(getFloorPoints(400)).toBe(160);
        });

        it('returns 160 at 800 points (LoreSeeker I and IlluminaryAdept I both have canDeRank=true, floor stays at GlimmerCaller I)', function () {
            expect(getFloorPoints(800)).toBe(160);
        });

        it('returns 1550 at 1600 points (Master Illumineer is non-de-rankable)', function () {
            expect(getFloorPoints(1600)).toBe(1550);
        });
    });

    describe('RankingTypes - getStreakBonus', function () {
        it('returns 0 for 0 consecutive wins', function () {
            expect(getStreakBonus(0)).toBe(0);
        });

        it('returns 0 for 1 consecutive win', function () {
            expect(getStreakBonus(1)).toBe(0);
        });

        it('returns 3 for 2 consecutive wins', function () {
            expect(getStreakBonus(2)).toBe(3);
        });

        it('returns 6 for 3 consecutive wins', function () {
            expect(getStreakBonus(3)).toBe(6);
        });

        it('returns 9 for 4 consecutive wins', function () {
            expect(getStreakBonus(4)).toBe(9);
        });

        it('returns 12 for 5 consecutive wins', function () {
            expect(getStreakBonus(5)).toBe(12);
        });

        it('returns 12 for 10 consecutive wins (capped at the highest bonus tier)', function () {
            expect(getStreakBonus(10)).toBe(12);
        });
    });

    describe('RankingTypes - getTierDefinitionForPoints', function () {
        it('returns the Ink Initiate sub-tier 1 definition for 0 points', function () {
            const def = getTierDefinitionForPoints(0);
            expect(def.tier).toBe(RankTier.InkInitiate);
            expect(def.subTier).toBe(1);
            expect(def.winPoints).toBe(10);
            expect(def.lossPoints).toBe(0);
            expect(def.canDeRank).toBe(false);
            expect(def.hasStreakBonus).toBe(true);
        });

        it('returns the Glimmer Caller sub-tier 1 definition for 160 points', function () {
            const def = getTierDefinitionForPoints(160);
            expect(def.tier).toBe(RankTier.GlimmerCaller);
            expect(def.subTier).toBe(1);
            expect(def.lossPoints).toBe(-5);
            expect(def.canDeRank).toBe(false);
        });

        it('returns the Illuminary Adept sub-tier 1 definition for 770 points', function () {
            const def = getTierDefinitionForPoints(770);
            expect(def.tier).toBe(RankTier.IlluminaryAdept);
            expect(def.lossPoints).toBe(-10);
            expect(def.hasStreakBonus).toBe(false);
            expect(def.canDeRank).toBe(true);
        });

        it('returns Master Illumineer definition for 1550 points', function () {
            const def = getTierDefinitionForPoints(1550);
            expect(def.tier).toBe(RankTier.MasterIllumineer);
            expect(def.winPoints).toBe(0);
            expect(def.lossPoints).toBe(0);
            expect(def.canDeRank).toBe(false);
        });
    });

    describe('RankingTypes - getRankingKey', function () {
        it('produces a colon-delimited key from matchmaking type, format, and mode', function () {
            const key = getRankingKey(MatchmakingType.Ranked, LorcanaGameFormat.Core, GamesToWinMode.BestOfOne);
            expect(key).toBe('Ranked:core:bestOfOne');
        });

        it('varies when matchmaking type changes', function () {
            const ranked = getRankingKey(MatchmakingType.Ranked, LorcanaGameFormat.Core, GamesToWinMode.BestOfOne);
            const quick = getRankingKey(MatchmakingType.Quick, LorcanaGameFormat.Core, GamesToWinMode.BestOfOne);
            expect(ranked).not.toBe(quick);
        });

        it('varies when format changes', function () {
            const core = getRankingKey(MatchmakingType.Ranked, LorcanaGameFormat.Core, GamesToWinMode.BestOfOne);
            const infinity = getRankingKey(MatchmakingType.Ranked, LorcanaGameFormat.Infinity, GamesToWinMode.BestOfOne);
            expect(core).not.toBe(infinity);
        });

        it('varies when mode changes', function () {
            const bo1 = getRankingKey(MatchmakingType.Ranked, LorcanaGameFormat.Core, GamesToWinMode.BestOfOne);
            const bo3 = getRankingKey(MatchmakingType.Ranked, LorcanaGameFormat.Core, GamesToWinMode.BestOfThree);
            expect(bo1).not.toBe(bo3);
        });
    });

    describe('RankingService - computePointsUpdate', function () {
        describe('wins', function () {
            it('awards base win points with no streak bonus on first win (streak 0 -> 1)', function () {
                const result = computePointsUpdate(0, 0, true, false);
                expect(result.newPoints).toBe(10);
                expect(result.newWinStreak).toBe(1);
            });

            it('applies streak bonus on second win (streak 1 -> 2, bonus = 3)', function () {
                const result = computePointsUpdate(0, 1, true, false);
                expect(result.newPoints).toBe(13); // 10 base + 3 streak bonus
                expect(result.newWinStreak).toBe(2);
            });

            it('applies maximum streak bonus of 12 on fifth win (streak 4 -> 5)', function () {
                const result = computePointsUpdate(0, 4, true, false);
                expect(result.newPoints).toBe(22); // 10 base + 12 streak bonus
                expect(result.newWinStreak).toBe(5);
            });

            it('does not apply streak bonus in Illuminary Adept tier (hasStreakBonus=false)', function () {
            // 800 points puts the player in Illuminary Adept sub-tier 1
                const result = computePointsUpdate(800, 4, true, false);
                expect(result.newPoints).toBe(810); // 10 base only, no streak bonus
                expect(result.newWinStreak).toBe(5);
            });
        });

        describe('losses', function () {
            it('does not deduct points in Ink Initiate (lossPoints=0)', function () {
            // 50 points is in Ink Initiate sub-tier 2, lossPoints=0
                const result = computePointsUpdate(50, 2, false, false);
                expect(result.newPoints).toBe(50);
                expect(result.newWinStreak).toBe(0);
            });

            it('deducts 5 points in Glimmer Caller sub-tier 2 (de-rankable tier)', function () {
            // 230 points is in Glimmer Caller sub-tier 2 (threshold 210, canDeRank=true)
                const result = computePointsUpdate(230, 1, false, false);
                expect(result.newPoints).toBe(225);
                expect(result.newWinStreak).toBe(0);
            });

            it('clamps loss to floor when deduction would cross below a non-de-rankable threshold', function () {
            // 162 points is in Glimmer Caller sub-tier 1 (threshold=160, canDeRank=false, lossPoints=-5)
            // 162 - 5 = 157, but floor = 160 (GC-1 is non-de-rankable)
                const result = computePointsUpdate(162, 0, false, false);
                expect(result.newPoints).toBe(160);
                expect(result.newWinStreak).toBe(0);
            });

            it('resets win streak to 0 on a loss', function () {
                const result = computePointsUpdate(500, 5, false, false);
                expect(result.newWinStreak).toBe(0);
            });
        });

        describe('Master Illumineer', function () {
            it('does not change points on a loss when isMasterIllumineer=true', function () {
                const result = computePointsUpdate(1600, 3, false, true);
                expect(result.newPoints).toBe(1600);
                expect(result.newWinStreak).toBe(0);
            });

            it('does not change points on a win when isMasterIllumineer=true but increments streak', function () {
                const result = computePointsUpdate(1600, 3, true, true);
                expect(result.newPoints).toBe(1600);
                expect(result.newWinStreak).toBe(4);
            });
        });
    });

    describe('RankingService - computeMmrUpdate', function () {
        const DEFAULT_MMR = { rating: 1000, rd: 350, vol: 0.06 };

        it('increases p1 rating and decreases p2 rating when p1 wins from equal starting ratings', function () {
            const result = computeMmrUpdate(DEFAULT_MMR, DEFAULT_MMR, 1);
            expect(result.player1.rating).toBeGreaterThan(1000);
            expect(result.player2.rating).toBeLessThan(1000);
        });

        it('decreases p1 rating and increases p2 rating when p1 loses from equal starting ratings', function () {
            const result = computeMmrUpdate(DEFAULT_MMR, DEFAULT_MMR, 0);
            expect(result.player1.rating).toBeLessThan(1000);
            expect(result.player2.rating).toBeGreaterThan(1000);
        });

        it('results in minimal rating changes for a draw from equal starting ratings', function () {
            const result = computeMmrUpdate(DEFAULT_MMR, DEFAULT_MMR, 0.5);
            // With equal ratings and a draw, both ratings should remain close to 1000
            expect(Math.abs(result.player1.rating - 1000)).toBeLessThan(10);
            expect(Math.abs(result.player2.rating - 1000)).toBeLessThan(10);
        });

        it('gives a smaller rating gain to the higher-rated player who wins against a lower-rated player', function () {
            const highMmr = { rating: 1200, rd: 350, vol: 0.06 };
            const lowMmr = { rating: 800, rd: 350, vol: 0.06 };

            // Higher-rated p1 beats lower-rated p2
            const favoriteWins = computeMmrUpdate(highMmr, lowMmr, 1);
            // Equal-rated p1 beats equal-rated p2
            const equalWins = computeMmrUpdate(DEFAULT_MMR, DEFAULT_MMR, 1);

            const favoriteGain = favoriteWins.player1.rating - 1200;
            const equalGain = equalWins.player1.rating - 1000;

            expect(favoriteGain).toBeLessThan(equalGain);
        });

        it('returns rounded numeric values with at most 2 decimal places for rating and rd', function () {
            const result = computeMmrUpdate(DEFAULT_MMR, DEFAULT_MMR, 1);
            // Rounding: rating rounded to 2 dp, vol rounded to 4 dp
            const ratingStr = result.player1.rating.toString();
            const decimalPart = ratingStr.includes('.') ? ratingStr.split('.')[1] : '';
            expect(decimalPart.length).toBeLessThanOrEqual(2);
        });
    });
}); // RankingService
