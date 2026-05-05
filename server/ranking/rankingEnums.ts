/**
 * Core ranking enums and interfaces extracted into a standalone module to
 * prevent the circular dependency that arises when rankingConfig.ts (which
 * holds the in-memory cache) imports from RankingTypes.ts (which imports
 * getRankingConfig from rankingConfig.ts).
 *
 * Both rankingConfig.ts and RankingTypes.ts import from here instead.
 * All other callers continue to import from RankingTypes.ts, which re-exports
 * everything defined here.
 */

export enum RankTier {
    InkInitiate = 'Ink Initiate',
    GlimmerCaller = 'Glimmer Caller',
    LoreSeeker = 'Lore Seeker',
    IlluminaryAdept = 'Illuminary Adept',
    MasterIllumineer = 'Master Illumineer',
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
