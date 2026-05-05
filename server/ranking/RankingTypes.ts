import type { LorcanaGameFormat, MatchmakingType, GamesToWinMode } from '../LorcanaGameFormat';
import { getRankingConfig } from './rankingConfig';
// Import from the shared enums module (avoids circular dependency with rankingConfig.ts)
// and re-export so all existing callers can continue to import from RankingTypes without change.
import { RankTier } from './rankingEnums';
import type { ITierDefinition, IStreakBonus } from './rankingEnums';

export { RankTier };
export type { ITierDefinition, IStreakBonus };

export interface IGlicko2Rating {
    rating: number;
    rd: number;
    vol: number;
}

export interface IRankingEntry {
    mmr: IGlicko2Rating;

    /** Rank tier points — only present for Ranked matchmaking type */
    points?: number;
    tier?: RankTier;
    subTier?: number | null;
    winStreak?: number;
    isMasterIllumineer?: boolean;

    /** Match-level W/L/D counters — incremented once per terminal match, reset on season end */
    wins?: number;
    losses?: number;
    draws?: number;

    /** Season peak — updated every game, cleared on season reset */
    peakPoints?: number;           // Ranked keys — highest points reached
    peakTier?: RankTier;           // Ranked keys — tier at peak points
    peakSubTier?: number | null;   // Ranked keys — sub-tier at peak points
    peakMmrRating?: number;        // All keys — stored internally, never sent to client
}

export const DEFAULT_RATING: IGlicko2Rating = { rating: 1000, rd: 350, vol: 0.06 };
export const DEFAULT_POINTS = 0;

export const TIER_PROGRESSION: readonly ITierDefinition[] = [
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

export const STREAK_BONUSES: readonly IStreakBonus[] = [
    { consecutiveWins: 2, bonusPoints: 3 },
    { consecutiveWins: 3, bonusPoints: 6 },
    { consecutiveWins: 4, bonusPoints: 9 },
    { consecutiveWins: 5, bonusPoints: 12 },
];

/** Generates a ranking key string for a given queue/format/mode combination */
export function getRankingKey(matchmakingType: MatchmakingType, format: LorcanaGameFormat, mode: GamesToWinMode): string {
    return `${matchmakingType}:${format}:${mode}`;
}

/**
 * Returns the current tier and sub-tier for a given points total.
 * Walks backwards through TIER_PROGRESSION to find the highest tier whose threshold <= points.
 */
export function getTierForPoints(points: number): { tier: RankTier; subTier: number | null } {
    const { tierProgression } = getRankingConfig();
    for (let i = tierProgression.length - 1; i >= 0; i--) {
        if (points >= tierProgression[i].pointsThreshold) {
            return { tier: tierProgression[i].tier, subTier: tierProgression[i].subTier };
        }
    }
    return { tier: RankTier.InkInitiate, subTier: 1 };
}

/**
 * Returns the tier definition for the given points total.
 */
export function getTierDefinitionForPoints(points: number): ITierDefinition {
    const { tierProgression } = getRankingConfig();
    for (let i = tierProgression.length - 1; i >= 0; i--) {
        if (points >= tierProgression[i].pointsThreshold) {
            return tierProgression[i];
        }
    }
    return tierProgression[0];
}

/**
 * Returns the floor points — the highest non-de-rankable tier threshold at or below current points.
 * Players cannot drop below this value through losses.
 */
export function getFloorPoints(points: number): number {
    const { tierProgression } = getRankingConfig();
    let floor = 0;
    for (const tierDef of tierProgression) {
        if (tierDef.pointsThreshold <= points && !tierDef.canDeRank) {
            floor = tierDef.pointsThreshold;
        }
    }
    return floor;
}

/**
 * Returns the streak bonus points for a given number of consecutive wins.
 * Returns 0 if no bonus applies (0 or 1 consecutive wins).
 */
export function getStreakBonus(consecutiveWins: number): number {
    const { streakBonuses } = getRankingConfig();
    let bonus = 0;
    for (const entry of streakBonuses) {
        if (consecutiveWins >= entry.consecutiveWins) {
            bonus = entry.bonusPoints;
        }
    }
    return bonus;
}
