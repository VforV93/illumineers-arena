import { Glicko2 } from 'glicko2';
import type { IGlicko2Rating, IRankingEntry } from './RankingTypes';
import {
    RankTier,
    DEFAULT_RATING,
    DEFAULT_POINTS,
    getRankingKey,
    getTierForPoints,
    getTierDefinitionForPoints,
    getFloorPoints,
    getStreakBonus,
} from './RankingTypes';
import type { IPlayerRankingEntity } from '../services/MongoDBInterfaces';
import { getMongoDbServiceAsync } from '../services/MongoDBService';
import { logger } from '../logger';
import { MatchmakingType, type LorcanaGameFormat, type GamesToWinMode } from '../LorcanaGameFormat';
import type { IRankedLobbyUserSnapshot } from '../gamenode/QueueHandler';

// ---------------------------------------------------------------------------
// Result interfaces
// ---------------------------------------------------------------------------

export interface IPlayerRankingSnapshot {
    mmrBefore: IGlicko2Rating;
    mmrAfter: IGlicko2Rating;
    pointsBefore?: number;
    pointsAfter?: number;
    tierBefore?: { tier: RankTier; subTier: number | null };
    tierAfter?: { tier: RankTier; subTier: number | null };
    streakBefore?: number;
    streakAfter?: number;
    isMasterIllumineer?: boolean;
    masterRankBefore?: number;
    masterRankAfter?: number;
}

export interface IRankingUpdateResult {
    player1: IPlayerRankingSnapshot;
    player2: IPlayerRankingSnapshot;
}

// ---------------------------------------------------------------------------
// Module-level constants
// ---------------------------------------------------------------------------

/** Glicko-2 configuration shared across all rating-period computations. */
const GLICKO2_SETTINGS = { tau: 0.5, rating: 1000, rd: 350, vol: 0.06 } as const;

// ---------------------------------------------------------------------------
// Pure computation — exported for testability
// ---------------------------------------------------------------------------

/**
 * Computes Glicko-2 MMR update for both players.
 * @param p1Mmr Player 1's current MMR
 * @param p2Mmr Player 2's current MMR
 * @param p1Outcome 1 = p1 wins, 0 = p1 loses, 0.5 = draw
 * @returns Updated ratings for both players
 */
export function computeMmrUpdate(
    p1Mmr: IGlicko2Rating,
    p2Mmr: IGlicko2Rating,
    p1Outcome: number
): { player1: IGlicko2Rating; player2: IGlicko2Rating } {
    const glicko = new Glicko2(GLICKO2_SETTINGS);

    const player1 = glicko.makePlayer(p1Mmr.rating, p1Mmr.rd, p1Mmr.vol);
    const player2 = glicko.makePlayer(p2Mmr.rating, p2Mmr.rd, p2Mmr.vol);

    glicko.addResult(player1, player2, p1Outcome);
    glicko.calculatePlayersRatings();

    return {
        player1: {
            rating: Math.round(player1.getRating() * 100) / 100,
            rd: Math.round(player1.getRd() * 100) / 100,
            vol: Math.round(player1.getVol() * 10000) / 10000,
        },
        player2: {
            rating: Math.round(player2.getRating() * 100) / 100,
            rd: Math.round(player2.getRd() * 100) / 100,
            vol: Math.round(player2.getVol() * 10000) / 10000,
        },
    };
}

/**
 * Computes rank points update after a game/match.
 * @param currentPoints Current rank points
 * @param currentWinStreak Current consecutive win count
 * @param isWin Whether the player won
 * @param isMasterIllumineer Whether the player has reached Master Illumineer (locked)
 * @returns Updated points and streak
 */
export function computePointsUpdate(
    currentPoints: number,
    currentWinStreak: number,
    isWin: boolean,
    isMasterIllumineer: boolean
): { newPoints: number; newWinStreak: number } {
    // Master Illumineer: points are locked, only track streak for display
    if (isMasterIllumineer) {
        return {
            newPoints: currentPoints,
            newWinStreak: isWin ? currentWinStreak + 1 : 0,
        };
    }

    const tierDef = getTierDefinitionForPoints(currentPoints);
    // Calculate the floor BEFORE applying any changes
    const floor = getFloorPoints(currentPoints);

    if (isWin) {
        const newStreak = currentWinStreak + 1;
        let pointsGain = tierDef.winPoints;

        // Apply streak bonus only if the tier allows it
        if (tierDef.hasStreakBonus) {
            pointsGain += getStreakBonus(newStreak);
        }

        const newPoints = currentPoints + pointsGain;
        return { newPoints, newWinStreak: newStreak };
    }
    // Loss
    let newPoints = currentPoints + tierDef.lossPoints; // lossPoints is 0 or negative
    // Apply floor protection
    newPoints = Math.max(newPoints, floor);
    return { newPoints, newWinStreak: 0 };
}

// ---------------------------------------------------------------------------
// Async helpers
// ---------------------------------------------------------------------------

/**
 * Loads a player's ranking entry for a specific key, creating defaults if not found.
 */
export async function getOrCreateRankingAsync(
    userId: string,
    key: string
): Promise<{ entity: IPlayerRankingEntity; entry: IRankingEntry }> {
    const mongoService = await getMongoDbServiceAsync();

    let entity: IPlayerRankingEntity | null = null;
    if (mongoService) {
        entity = await mongoService.getPlayerRankingAsync(userId);
    }

    if (!entity) {
        entity = {
            userId,
            rankings: {},
            updatedAt: new Date().toISOString(),
        };
    }

    if (!entity.rankings[key]) {
        entity.rankings[key] = {
            mmr: { ...DEFAULT_RATING },
            points: DEFAULT_POINTS,
            tier: RankTier.InkInitiate,
            subTier: 1,
            winStreak: 0,
            isMasterIllumineer: false,
        };
    }

    return { entity, entry: entity.rankings[key] };
}

/**
 * Loads the MMR and (for ranked queues) the lobby snapshot for a player joining the matchmaking queue.
 * Falls back to sensible defaults when the DB is unavailable or the player has no ranking entry yet.
 */
export async function loadQueueEntryDataAsync(
    userId: string,
    matchmakingType: MatchmakingType,
    format: LorcanaGameFormat,
    gamesToWinMode: GamesToWinMode,
): Promise<{ mmr: number; rankedLobbySnapshot: IRankedLobbyUserSnapshot | undefined }> {
    const rankingKey = getRankingKey(matchmakingType, format, gamesToWinMode);

    try {
        const mongoService = await getMongoDbServiceAsync();

        if (!mongoService) {
            return {
                mmr: DEFAULT_RATING.rating,
                rankedLobbySnapshot: matchmakingType === MatchmakingType.Ranked
                    ? { tier: RankTier.InkInitiate, subTier: 1, masterRank: null }
                    : undefined,
            };
        }

        const rankingEntity = await mongoService.getPlayerRankingAsync(userId);
        const entry = rankingEntity?.rankings?.[rankingKey];
        const mmr = entry?.mmr?.rating ?? DEFAULT_RATING.rating;

        if (matchmakingType !== MatchmakingType.Ranked) {
            return { mmr, rankedLobbySnapshot: undefined };
        }

        const tier = entry?.tier ?? RankTier.InkInitiate;
        const subTier = entry?.subTier ?? 1;
        let masterRank: number | null = null;

        if (entry?.isMasterIllumineer && entry?.mmr?.rating != null) {
            try {
                const result = await mongoService.getMasterIllumineerRankAsync(rankingKey, entry.mmr.rating);
                masterRank = result?.rank ?? null;
            } catch (miError) {
                logger.warn(`RankingService: Failed to load Master Illumineer rank for user ${userId}`, {
                    error: miError instanceof Error ? miError.message : String(miError),
                });
            }
        }

        return {
            mmr,
            rankedLobbySnapshot: { tier, subTier: tier === RankTier.MasterIllumineer ? null : subTier, masterRank },
        };
    } catch (error) {
        logger.error(`RankingService: Failed to load queue entry data for user ${userId}, using defaults`, {
            error: error instanceof Error ? error.message : String(error),
        });
        return { mmr: DEFAULT_RATING.rating, rankedLobbySnapshot: undefined };
    }
}

// ---------------------------------------------------------------------------
// Full update flow
// ---------------------------------------------------------------------------

/**
 * Updates ratings for both players after a game/match ends.
 * Computes MMR changes (always) and points/tier changes (Ranked only).
 * Persists to DB and returns before/after snapshots.
 */
export async function updateRatingsAsync(params: {
    player1Id: string;
    player2Id: string;
    winnerId: string | 'draw';
    matchmakingType: MatchmakingType;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
}): Promise<IRankingUpdateResult> {
    const { player1Id, player2Id, winnerId, matchmakingType, format, mode } = params;
    const key = getRankingKey(matchmakingType, format, mode);

    // Load rankings
    const { entity: entity1, entry: entry1 } = await getOrCreateRankingAsync(player1Id, key);
    const { entity: entity2, entry: entry2 } = await getOrCreateRankingAsync(player2Id, key);

    // Snapshot before
    const p1MmrBefore = { ...entry1.mmr };
    const p2MmrBefore = { ...entry2.mmr };
    const p1PointsBefore = entry1.points;
    const p2PointsBefore = entry2.points;
    const p1TierBefore = getTierForPoints(entry1.points ?? 0);
    const p2TierBefore = getTierForPoints(entry2.points ?? 0);
    const p1StreakBefore = entry1.winStreak ?? 0;
    const p2StreakBefore = entry2.winStreak ?? 0;

    // Determine outcome from player1's perspective
    let p1Outcome: number;
    if (winnerId === 'draw') {
        p1Outcome = 0.5;
    } else if (winnerId === player1Id) {
        p1Outcome = 1;
    } else {
        p1Outcome = 0;
    }

    // Compute MMR update
    const mmrResult = computeMmrUpdate(entry1.mmr, entry2.mmr, p1Outcome);
    entry1.mmr = mmrResult.player1;
    entry2.mmr = mmrResult.player2;

    // Peak MMR rating (all keys — stored internally, not exposed to client)
    if (mmrResult.player1.rating > (entry1.peakMmrRating ?? 0)) {
        entry1.peakMmrRating = mmrResult.player1.rating;
    }
    if (mmrResult.player2.rating > (entry2.peakMmrRating ?? 0)) {
        entry2.peakMmrRating = mmrResult.player2.rating;
    }

    // W/L/D match-level counters (all matchmaking types)
    if (winnerId === player1Id) {
        entry1.wins = (entry1.wins ?? 0) + 1;
        entry2.losses = (entry2.losses ?? 0) + 1;
    } else if (winnerId === player2Id) {
        entry2.wins = (entry2.wins ?? 0) + 1;
        entry1.losses = (entry1.losses ?? 0) + 1;
    } else {
        // draw
        entry1.draws = (entry1.draws ?? 0) + 1;
        entry2.draws = (entry2.draws ?? 0) + 1;
    }

    // Compute points update (Ranked only)
    const isRanked = matchmakingType === MatchmakingType.Ranked;
    if (isRanked) {
        const p1IsWin = winnerId === player1Id;
        const p2IsWin = winnerId === player2Id;

        if (winnerId !== 'draw') {
            const p1Update = computePointsUpdate(
                entry1.points ?? 0,
                entry1.winStreak ?? 0,
                p1IsWin,
                entry1.isMasterIllumineer ?? false
            );
            entry1.points = p1Update.newPoints;
            entry1.winStreak = p1Update.newWinStreak;

            const p2Update = computePointsUpdate(
                entry2.points ?? 0,
                entry2.winStreak ?? 0,
                p2IsWin,
                entry2.isMasterIllumineer ?? false
            );
            entry2.points = p2Update.newPoints;
            entry2.winStreak = p2Update.newWinStreak;
        }
        // Draws: no points change, streak resets to 0
        if (winnerId === 'draw') {
            entry1.winStreak = 0;
            entry2.winStreak = 0;
        }

        // Update tier info
        const p1TierAfter = getTierForPoints(entry1.points ?? 0);
        entry1.tier = p1TierAfter.tier;
        entry1.subTier = p1TierAfter.subTier;

        const p2TierAfter = getTierForPoints(entry2.points ?? 0);
        entry2.tier = p2TierAfter.tier;
        entry2.subTier = p2TierAfter.subTier;

        // Check for Master Illumineer promotion (one-way lock)
        if (entry1.tier === RankTier.MasterIllumineer) {
            entry1.isMasterIllumineer = true;
        }
        if (entry2.tier === RankTier.MasterIllumineer) {
            entry2.isMasterIllumineer = true;
        }

        // Peak points / tier (Ranked only)
        const updateRankedPeak = (entry: IRankingEntry) => {
            if (entry.peakPoints === undefined || (entry.points ?? 0) > entry.peakPoints) {
                entry.peakPoints = entry.points;
                entry.peakTier = entry.tier;
                entry.peakSubTier = entry.subTier;
            }
        };
        updateRankedPeak(entry1);
        updateRankedPeak(entry2);
    }

    // Save to DB
    entity1.rankings[key] = entry1;
    entity1.updatedAt = new Date().toISOString();
    entity2.rankings[key] = entry2;
    entity2.updatedAt = new Date().toISOString();

    const mongoService = await getMongoDbServiceAsync();
    if (mongoService) {
        try {
            await Promise.all([
                mongoService.upsertPlayerRankingAsync(entity1),
                mongoService.upsertPlayerRankingAsync(entity2),
            ]);
        } catch (error) {
            logger.error('RankingService: Failed to save rankings', {
                error: error instanceof Error ? error.message : String(error),
                player1Id,
                player2Id,
            });
        }
    }

    // Build result
    const result: IRankingUpdateResult = {
        player1: {
            mmrBefore: p1MmrBefore,
            mmrAfter: entry1.mmr,
            ...(isRanked
                ? {
                    pointsBefore: p1PointsBefore ?? 0,
                    pointsAfter: entry1.points ?? 0,
                    tierBefore: p1TierBefore,
                    tierAfter: getTierForPoints(entry1.points ?? 0),
                    streakBefore: p1StreakBefore,
                    streakAfter: entry1.winStreak ?? 0,
                    isMasterIllumineer: entry1.isMasterIllumineer ?? false,
                }
                : {}),
        },
        player2: {
            mmrBefore: p2MmrBefore,
            mmrAfter: entry2.mmr,
            ...(isRanked
                ? {
                    pointsBefore: p2PointsBefore ?? 0,
                    pointsAfter: entry2.points ?? 0,
                    tierBefore: p2TierBefore,
                    tierAfter: getTierForPoints(entry2.points ?? 0),
                    streakBefore: p2StreakBefore,
                    streakAfter: entry2.winStreak ?? 0,
                    isMasterIllumineer: entry2.isMasterIllumineer ?? false,
                }
                : {}),
        },
    };

    return result;
}
