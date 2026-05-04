import type { LorcanaGameFormat, MatchmakingType, GamesToWinMode } from '../LorcanaGameFormat';

export enum RankTier {
    InkInitiate = 'Ink Initiate',
    GlimmerCaller = 'Glimmer Caller',
    LoreSeeker = 'Lore Seeker',
    IlluminaryAdept = 'Illuminary Adept',
    MasterIllumineer = 'Master Illumineer',
}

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
}

export interface ITierDefinition {
    tier: RankTier;
    subTier: number | null;
    pointsThreshold: number;
    winPoints: number;
    lossPoints: number;
    canDeRank: boolean;
    hasStreakBonus: boolean;
}

export interface IStreakBonus {
    consecutiveWins: number;
    bonusPoints: number;
}

export const DEFAULT_RATING: IGlicko2Rating = { rating: 1000, rd: 350, vol: 0.06 };
export const DEFAULT_POINTS = 0;

export const TIER_PROGRESSION: readonly ITierDefinition[] = [
    { tier: RankTier.InkInitiate, subTier: 1, pointsThreshold: 0, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 2, pointsThreshold: 30, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 3, pointsThreshold: 60, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.InkInitiate, subTier: 4, pointsThreshold: 110, winPoints: 10, lossPoints: 0, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 1, pointsThreshold: 160, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 2, pointsThreshold: 210, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 3, pointsThreshold: 260, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.GlimmerCaller, subTier: 4, pointsThreshold: 320, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 1, pointsThreshold: 385, winPoints: 10, lossPoints: -5, canDeRank: false, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 2, pointsThreshold: 455, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 3, pointsThreshold: 530, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
    { tier: RankTier.LoreSeeker, subTier: 4, pointsThreshold: 650, winPoints: 10, lossPoints: -5, canDeRank: true, hasStreakBonus: true },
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
    for (let i = TIER_PROGRESSION.length - 1; i >= 0; i--) {
        if (points >= TIER_PROGRESSION[i].pointsThreshold) {
            return { tier: TIER_PROGRESSION[i].tier, subTier: TIER_PROGRESSION[i].subTier };
        }
    }
    return { tier: RankTier.InkInitiate, subTier: 1 };
}

/**
 * Returns the tier definition for the given points total.
 */
export function getTierDefinitionForPoints(points: number): ITierDefinition {
    for (let i = TIER_PROGRESSION.length - 1; i >= 0; i--) {
        if (points >= TIER_PROGRESSION[i].pointsThreshold) {
            return TIER_PROGRESSION[i];
        }
    }
    return TIER_PROGRESSION[0];
}

/**
 * Returns the floor points — the highest non-de-rankable tier threshold at or below current points.
 * Players cannot drop below this value through losses.
 */
export function getFloorPoints(points: number): number {
    let floor = 0;
    for (const tierDef of TIER_PROGRESSION) {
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
    let bonus = 0;
    for (const entry of STREAK_BONUSES) {
        if (consecutiveWins >= entry.consecutiveWins) {
            bonus = entry.bonusPoints;
        }
    }
    return bonus;
}
