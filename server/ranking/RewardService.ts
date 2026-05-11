import { RankTier } from './rankingEnums';
import type { IWeeklyRewardConfig, ISeasonEndRewardConfig, IWeeklyMiTopReward, IWeeklyMiTopCosmetic } from '../services/MongoDBInterfaces';
import type { IRankingEntry } from './RankingTypes';
import type { ITierDefinition } from './rankingEnums';

/**
 * Zero-based index into tier-indexed reward config rows (`tixByTier*`,
 * `cosmeticsByTier*`). Must stay aligned with how ranking config arrays order tiers.
 */
export const RANK_TIER_CONFIG_INDEX: Record<RankTier, number> = {
    [RankTier.InkInitiate]: 0,
    [RankTier.GlimmerCaller]: 1,
    [RankTier.LoreSeeker]: 2,
    [RankTier.IlluminaryAdept]: 3,
    [RankTier.MasterIllumineer]: 4,
};

/**
 * Returns the multiplier for gamesPlayed from the threshold curve.
 * Picks the bracket with the highest minGames still <= gamesPlayed.
 * Returns 0 if no bracket qualifies.
 */
export function computeMultiplier(
    gamesPlayed: number,
    thresholds: IWeeklyRewardConfig['gamesThresholds']
): number {
    let multiplier = 0;
    let found = false;
    for (const bracket of thresholds) {
        if (gamesPlayed >= bracket.minGames) {
            multiplier = bracket.multiplier;
            found = true;
        }
    }
    return found ? multiplier : 0;
}

/**
 * Computes weekly tix. floor(baseTix * gamesMultiplier * modeMultiplier).
 * Returns 0 if the games threshold is not met or tier/subTier is missing from config.
 *
 * Pass modeMultiplier (default 1.0) so both multipliers are applied in a single
 * Math.floor, avoiding double-rounding when the caller also has a mode multiplier.
 */
export function computeWeeklyTix(
    tier: RankTier,
    subTier: number | null,
    gamesPlayed: number,
    config: IWeeklyRewardConfig,
    modeMultiplier: number = 1.0
): number {
    const tierIndex = RANK_TIER_CONFIG_INDEX[tier];
    if (tierIndex === undefined) {
        return 0;
    }

    const entry = config.tixByTierAndSubTier.find(
        (e) => e.tier === tierIndex && e.subTier === subTier
    );
    if (!entry) {
        return 0;
    }

    const multiplier = computeMultiplier(gamesPlayed, config.gamesThresholds);
    if (multiplier === 0) {
        return 0;
    }

    return Math.floor(entry.tix * multiplier * modeMultiplier);
}

/**
 * Computes weekly tix for a Master Illumineer player, using their rank position
 * among all MI players to determine the top-% bucket.
 *
 * percentile = (rank / total) * 100
 * Scans miTopRewards ascending by topPercent; picks first bucket where percentile <= topPercent.
 * Falls back to computeWeeklyTix(MasterIllumineer, null, gamesPlayed, config) if no bucket matches
 * or if miTopRewards is absent/empty.
 *
 * @param rank          1-based rank position (rank 1 = highest MMR)
 * @param total         total number of MI players for this ranking key
 * @param gamesPlayed   games played in the week window
 * @param config        weekly reward config
 * @param modeMultiplier  mode multiplier (default 1.0); applied in the same single Math.floor
 *                        as the games multiplier to avoid double-rounding
 * @returns             tix amount (0 if games threshold not met)
 */
export function computeMiWeeklyTix(
    rank: number,
    total: number,
    gamesPlayed: number,
    config: IWeeklyRewardConfig,
    modeMultiplier: number = 1.0
): number {
    const miTopRewards = config.miTopRewards;

    if (!miTopRewards || miTopRewards.length === 0) {
        return computeWeeklyTix(RankTier.MasterIllumineer, null, gamesPlayed, config, modeMultiplier);
    }

    const percentile = (rank / total) * 100;

    // miTopRewards is sorted ascending by topPercent — first match wins (most exclusive)
    const bucket = miTopRewards
        .slice()
        .sort((a: IWeeklyMiTopReward, b: IWeeklyMiTopReward) => a.topPercent - b.topPercent)
        .find((b: IWeeklyMiTopReward) => percentile <= b.topPercent);

    if (!bucket) {
        // Outside all buckets — fallback to base MI tix
        return computeWeeklyTix(RankTier.MasterIllumineer, null, gamesPlayed, config, modeMultiplier);
    }

    const multiplier = computeMultiplier(gamesPlayed, config.gamesThresholds);
    if (multiplier === 0) {
        return 0;
    }

    return Math.floor(bucket.tix * multiplier * modeMultiplier);
}

/**
 * Computes season-end tix for the player's final tier. Returns 0 if tier missing from config.
 */
export function computeSeasonEndTix(tier: RankTier, config: ISeasonEndRewardConfig): number {
    const tierIndex = RANK_TIER_CONFIG_INDEX[tier];
    if (tierIndex === undefined) {
        return 0;
    }

    return config.tixByTier[tierIndex] ?? 0;
}

/**
 * Looks up the mode multiplier for a given ranking key.
 * The mode is the last colon-separated segment of the ranking key
 * (e.g. "Ranked:core:bestOfThree" → "bestOfThree").
 * Returns 1.0 if no multiplier is configured for that mode, or if
 * modeMultipliers is absent from config.
 */
export function lookupModeMultiplier(rankingKey: string, config: IWeeklyRewardConfig): number {
    if (!config.modeMultipliers) {
        return 1.0;
    }
    const mode = rankingKey.split(':').at(-1) ?? '';
    return config.modeMultipliers[mode] ?? 1.0;
}

/**
 * Returns the catalog itemKeys to grant for a player finishing the week at
 * (tier, subTier). Returns [] when no cosmetics are configured for that
 * tier+subTier or when the config has no `cosmeticsByTierAndSubTier` array.
 */
export function computeWeeklyCosmetics(
    tier: RankTier,
    subTier: number | null,
    config: IWeeklyRewardConfig
): string[] {
    if (!config.cosmeticsByTierAndSubTier) {
        return [];
    }

    const tierIndex = RANK_TIER_CONFIG_INDEX[tier];
    if (tierIndex === undefined) {
        return [];
    }

    const entry = config.cosmeticsByTierAndSubTier.find(
        (e) => e.tier === tierIndex && e.subTier === subTier
    );
    return entry?.itemKeys ?? [];
}

/**
 * Returns the catalog itemKeys to grant for a Master Illumineer player based
 * on their rank position within MI (top-% bucket).
 *
 * percentile = (rank / total) * 100; scans miCosmetics ascending by topPercent;
 * picks the first bucket where percentile <= topPercent (most exclusive first).
 * Falls back to computeWeeklyCosmetics(MasterIllumineer, null, config) if
 * miCosmetics is absent/empty or no bucket matches.
 */
export function computeMiWeeklyCosmetics(
    rank: number,
    total: number,
    config: IWeeklyRewardConfig
): string[] {
    const miCosmetics = config.miCosmetics;
    if (!miCosmetics || miCosmetics.length === 0) {
        return computeWeeklyCosmetics(RankTier.MasterIllumineer, null, config);
    }

    const percentile = (rank / total) * 100;

    const bucket = miCosmetics
        .slice()
        .sort((a: IWeeklyMiTopCosmetic, b: IWeeklyMiTopCosmetic) => a.topPercent - b.topPercent)
        .find((b: IWeeklyMiTopCosmetic) => percentile <= b.topPercent);

    if (!bucket) {
        return computeWeeklyCosmetics(RankTier.MasterIllumineer, null, config);
    }

    return bucket.itemKeys;
}

/**
 * Returns the cumulative weekly cosmetics for a player: every (tier, subTier)
 * bucket at or below the player's current rank, deduplicated.
 *
 * Rules:
 *  - Non-MI player at (tier T, subTier S): include every cosmeticsByTierAndSubTier
 *    entry where entry.tier < T, or entry.tier === T and entry.subTier <= S.
 *  - MI player: include every entry with entry.tier < MI tier, plus the MI
 *    bucket from computeMiWeeklyCosmetics (which itself falls back to the MI
 *    tier entry when miCosmetics is absent / no bucket matches). The MI tier
 *    rows in cosmeticsByTierAndSubTier are skipped here to avoid overlap with
 *    that fallback.
 */
export function computeWeeklyCumulativeCosmetics(
    tier: RankTier,
    subTier: number | null,
    miRankInfo: { rank: number; total: number } | undefined,
    config: IWeeklyRewardConfig
): string[] {
    const playerTierIndex = RANK_TIER_CONFIG_INDEX[tier];
    if (playerTierIndex === undefined) {
        return [];
    }

    const result: string[] = [];
    const isPlayerMi = tier === RankTier.MasterIllumineer;
    const playerSubTier = subTier ?? 0;

    if (config.cosmeticsByTierAndSubTier) {
        for (const entry of config.cosmeticsByTierAndSubTier) {
            if (entry.tier < playerTierIndex) {
                result.push(...entry.itemKeys);
            } else if (!isPlayerMi && entry.tier === playerTierIndex && (entry.subTier ?? 0) <= playerSubTier) {
                result.push(...entry.itemKeys);
            }
        }
    }

    if (isPlayerMi) {
        if (miRankInfo !== undefined) {
            result.push(...computeMiWeeklyCosmetics(miRankInfo.rank, miRankInfo.total, config));
        } else {
            result.push(...computeWeeklyCosmetics(RankTier.MasterIllumineer, null, config));
        }
    }

    return Array.from(new Set(result));
}

/**
 * Returns the catalog itemKeys to grant at season end for a player finishing
 * at the given tier. Returns [] when no cosmetics are configured for the tier.
 */
export function computeSeasonEndCosmetics(
    tier: RankTier,
    config: ISeasonEndRewardConfig
): string[] {
    if (!config.cosmeticsByTier) {
        return [];
    }

    const tierIndex = RANK_TIER_CONFIG_INDEX[tier];
    if (tierIndex === undefined) {
        return [];
    }

    return config.cosmeticsByTier[tierIndex] ?? [];
}

/**
 * Applies soft reset to one IRankingEntry. Returns a NEW object (no mutation).
 * Rules:
 *   previousTier = max(currentTier - 1, RankTier.InkInitiate)
 *   points = minimum pointsThreshold for previousTier in tierProgression
 *   tier = previousTier
 *   subTier = 1
 *   winStreak = 0
 *   isMasterIllumineer = false
 *   mmr = unchanged (same reference is fine)
 */
export function applySoftReset(entry: IRankingEntry, tierProgression: ITierDefinition[]): IRankingEntry {
    const tierOrder: RankTier[] = [
        RankTier.InkInitiate,
        RankTier.GlimmerCaller,
        RankTier.LoreSeeker,
        RankTier.IlluminaryAdept,
        RankTier.MasterIllumineer,
    ];

    const currentTier = entry.tier ?? RankTier.InkInitiate;
    const currentIndex = tierOrder.indexOf(currentTier);
    const previousIndex = Math.max(currentIndex - 1, 0);
    const previousTier = tierOrder[previousIndex];

    // Find the minimum pointsThreshold for the previousTier
    const thresholdsForTier = tierProgression
        .filter((def) => def.tier === previousTier)
        .map((def) => def.pointsThreshold);

    const minPoints = thresholdsForTier.length > 0
        ? Math.min(...thresholdsForTier)
        : 0;

    return {
        mmr: entry.mmr,
        points: minPoints,
        tier: previousTier,
        subTier: 1,
        winStreak: 0,
        isMasterIllumineer: false,
        // Season peak resets — old peak already captured in RANK_seasonHistory snapshot
        peakPoints: undefined,
        peakTier: undefined,
        peakSubTier: undefined,
        peakMmrRating: undefined,
        // W/L/D counters reset on season end
        wins: undefined,
        losses: undefined,
        draws: undefined,
    };
}
