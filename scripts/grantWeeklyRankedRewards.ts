/**
 * grantWeeklyRankedRewards.ts
 *
 * Batch script: grant weekly Tix rewards to all players who have an active
 * ranking entry in the current season, based on their tier and the number of
 * ranked games played in the target week.
 *
 * Usage:
 *   ts-node scripts/grantWeeklyRankedRewards.ts [--weekId YYYY-Www] [--dry-run]
 *
 * --weekId   ISO week identifier, e.g. "2026-W18".
 *            Defaults to the most recently completed week (last Monday–Sunday).
 * --dry-run  Print what would happen without writing anything to the database.
 *
 * The script is idempotent: it uses dedupKey = "weeklyRankReward:<weekId>:<userId>:<rankingKey>"
 * so re-running for the same week is safe — already-granted entries are skipped.
 */

import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import type { IPlayerRankingEntity, IRankingConfigEntity, IWeeklyMiTopReward } from '../server/services/MongoDBInterfaces';
import { TixRewardReason } from '../server/wallet/WalletTypes';
import type { ITixLedgerEntry } from '../server/wallet/WalletTypes';
import { creditTixWithClientAsync } from '../server/wallet/WalletUtils';
import { computeWeeklyTix, computeMultiplier, computeMiWeeklyTix, lookupModeMultiplier, computeWeeklyCumulativeCosmetics, RANK_TIER_CONFIG_INDEX } from '../server/ranking/RewardService';
import { grantInventoryItemWithClientAsync } from '../server/cosmetics/grantUtils';
import { RankTier } from '../server/ranking/rankingEnums';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI ?? '';
if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required.');
}

// ---------------------------------------------------------------------------
// Week helpers
// ---------------------------------------------------------------------------

/**
 * Returns the ISO week id (e.g. "2026-W18") for the week that ends most
 * recently before `now`. We target the previous complete week so all games
 * in that window have been recorded.
 */
function getPreviousWeekId(now: Date = new Date()): string {
    // Monday of the current week
    const dayOfWeek = now.getUTCDay(); // 0=Sun, 1=Mon...
    const daysToLastMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const currentMonday = new Date(now);
    currentMonday.setUTCDate(now.getUTCDate() - daysToLastMonday);
    currentMonday.setUTCHours(0, 0, 0, 0);

    // Monday of the previous week
    const prevMonday = new Date(currentMonday);
    prevMonday.setUTCDate(currentMonday.getUTCDate() - 7);

    return dateToIsoWeekId(prevMonday);
}

function dateToIsoWeekId(monday: Date): string {
    // ISO week number: Jan 4 is always in week 1
    const year = monday.getUTCFullYear();
    const startOfYear = new Date(Date.UTC(year, 0, 1));
    const dayOfYear = Math.floor((monday.getTime() - startOfYear.getTime()) / 86400000);
    const startDow = startOfYear.getUTCDay(); // 0=Sun
    const isoStartDow = startDow === 0 ? 6 : startDow - 1; // Mon=0
    const weekNum = Math.ceil((dayOfYear + isoStartDow + 1) / 7);
    return `${year}-W${String(weekNum).padStart(2, '0')}`;
}

/**
 * Returns [startDate, endDate] as ISO strings for the given weekId.
 * e.g. "2026-W18" → ["2026-04-27T00:00:00.000Z", "2026-05-03T23:59:59.999Z"]
 */
function weekIdToDateRange(weekId: string): [string, string] {
    const match = (/^(\d{4})-W(\d{2})$/).exec(weekId);
    if (!match) {
        throw new Error(`Invalid weekId format: ${weekId}. Expected YYYY-Www`);
    }
    const year = parseInt(match[1], 10);
    const week = parseInt(match[2], 10);

    // Find the Monday of ISO week 1: the week containing Jan 4
    const jan4 = new Date(Date.UTC(year, 0, 4));
    const jan4Dow = jan4.getUTCDay(); // 0=Sun
    const isoJan4Dow = jan4Dow === 0 ? 6 : jan4Dow - 1; // Mon=0
    const week1Monday = new Date(jan4);
    week1Monday.setUTCDate(jan4.getUTCDate() - isoJan4Dow);

    const targetMonday = new Date(week1Monday);
    targetMonday.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7);

    const targetSunday = new Date(targetMonday);
    targetSunday.setUTCDate(targetMonday.getUTCDate() + 6);
    targetSunday.setUTCHours(23, 59, 59, 999);

    return [targetMonday.toISOString(), targetSunday.toISOString()];
}

// ---------------------------------------------------------------------------
// CLI argument parsing
// ---------------------------------------------------------------------------

function parseArgs(): { weekId: string; dryRun: boolean } {
    const args = process.argv.slice(2);
    const dryRun = args.includes('--dry-run');
    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--weekId' && args[i + 1]) {
            return { weekId: args[++i], dryRun };
        }
    }
    return { weekId: getPreviousWeekId(), dryRun };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
    const { weekId, dryRun } = parseArgs();
    const [weekStart, weekEnd] = weekIdToDateRange(weekId);

    if (dryRun) {
        console.log('\n[DRY RUN] No changes will be written to the database.\n');
    }

    console.log(`\nWeekly Tix Rewards — week: ${weekId} (${weekStart.slice(0, 10)} → ${weekEnd.slice(0, 10)})`);

    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(MONGODB_DATABASE_NAME);

    // Ensure dedupKey unique index exists. MongoDBService creates this on server
    // startup, but scripts run independently and must not rely on the server
    // having started first. createIndex is idempotent — no-op if already present.
    await db.collection(COLLECTION_NAMES.TIX_LEDGER).createIndex({ dedupKey: 1 }, { unique: true });
    await db.collection(COLLECTION_NAMES.INV_GRANTS).createIndex({ dedupKey: 1 }, { unique: true });

    // Load active ranking config
    const configDocs = await db
        .collection(COLLECTION_NAMES.RANKING_CONFIG)
        .find({ isActive: true })
        .sort({ version: -1 })
        .limit(1)
        .toArray();

    const config = configDocs[0] as unknown as IRankingConfigEntity | undefined;
    if (!config) {
        console.error('No active ranking config found. Aborting.');
        await client.close();
        process.exit(1);
    }

    const weeklyConfig = config.weeklyRewardConfig;
    if (!weeklyConfig || !weeklyConfig.enabled) {
        console.log('Weekly reward config is disabled or missing. Nothing to do.');
        await client.close();
        return;
    }

    const seasonId = `${config.setId}:v${config.version}`;
    const eligibleTypes: string[] = weeklyConfig.eligibleMatchmakingTypes;

    // Load all player rankings
    const rankingDocs = await db
        .collection(COLLECTION_NAMES.PLAYER_RANKINGS)
        .find({})
        .toArray() as unknown as IPlayerRankingEntity[];

    // ---------------------------------------------------------------------------
    // Pre-build MI rank map: for each rankingKey, compute rank and total for all
    // Master Illumineer players based on MMR. Avoids N+1 queries.
    // Map structure: rankingKey → Map<userId, { rank, total }>
    //
    // Used for weekly MI Tix (miTopRewards) and for percentile MI cosmetics
    // (miCosmetics). If only miCosmetics is configured, we still need this map
    // so computeWeeklyCumulativeCosmetics receives bestMiRankInfo.
    // ---------------------------------------------------------------------------
    const miRankMap = new Map<string, Map<string, { rank: number; total: number }>>();

    const needsMiRankMap =
        (weeklyConfig.miTopRewards && weeklyConfig.miTopRewards.length > 0) ||
        (weeklyConfig.miCosmetics && weeklyConfig.miCosmetics.length > 0);

    if (needsMiRankMap) {
        // Collect all ranking keys that appear in any player's rankings
        const allRankingKeys = new Set<string>();
        for (const doc of rankingDocs) {
            for (const key of Object.keys(doc.rankings ?? {})) {
                allRankingKeys.add(key);
            }
        }

        for (const rankingKey of allRankingKeys) {
            const isMasterField = `rankings.${rankingKey}.isMasterIllumineer`;
            const ratingField = `rankings.${rankingKey}.mmr.rating`;

            const miPlayers = await db
                .collection(COLLECTION_NAMES.PLAYER_RANKINGS)
                .find({ [isMasterField]: true })
                .project({ userId: 1, [ratingField]: 1 })
                .toArray() as unknown as { userId: string; rankings: Record<string, { mmr?: { rating: number } }> }[];

            if (miPlayers.length === 0) {
                continue;
            }

            const total = miPlayers.length;

            // Sort descending by rating; players with same rating get the same rank (competition ranking)
            const sorted = miPlayers
                .map((p) => ({ userId: p.userId, rating: p.rankings?.[rankingKey]?.mmr?.rating ?? 0 }))
                .sort((a, b) => b.rating - a.rating);

            const keyMap = new Map<string, { rank: number; total: number }>();
            let currentRank = 1;
            for (let i = 0; i < sorted.length; i++) {
                if (i > 0 && sorted[i].rating < sorted[i - 1].rating) {
                    currentRank = i + 1;
                }
                keyMap.set(sorted[i].userId, { rank: currentRank, total });
            }

            miRankMap.set(rankingKey, keyMap);
        }
    }

    console.log(`Processing ${rankingDocs.length} player ranking documents...`);

    let grantedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    let cosmeticsGrantedCount = 0;
    let cosmeticsSkippedCount = 0;

    for (const playerRanking of rankingDocs) {
        const userId = playerRanking.userId;
        const rankingsMap = playerRanking.rankings as Record<string, {
            tier?: RankTier;
            subTier?: number | null;
            isMasterIllumineer?: boolean;
            mmr?: { rating: number };
        } | undefined>;

        for (const rankingKey of Object.keys(rankingsMap)) {
            const entry = rankingsMap[rankingKey];
            if (!entry || entry.tier === undefined) {
                continue;
            }

            const tier = entry.tier as RankTier;
            const subTier = entry.subTier !== undefined ? entry.subTier : null;

            // Count ranked games in the week window
            const gamesPlayed = await db
                .collection(COLLECTION_NAMES.GAME_RECORDS)
                .countDocuments({
                    $or: [{ player1Id: userId }, { player2Id: userId }],
                    matchmakingType: { $in: eligibleTypes },
                    endedAt: { $gte: weekStart, $lte: weekEnd },
                });

            let tixAmount: number;
            let miTopPercent: number | undefined;
            let miRankInfo: { rank: number; total: number } | undefined;

            // Resolve the mode multiplier up front so it can be forwarded into the
            // compute functions, where it is applied in a single Math.floor together
            // with the games multiplier (avoiding double-rounding).
            const modeMultiplier = lookupModeMultiplier(rankingKey, weeklyConfig);

            if (tier === RankTier.MasterIllumineer && weeklyConfig.miTopRewards && weeklyConfig.miTopRewards.length > 0) {
                miRankInfo = miRankMap.get(rankingKey)?.get(userId);
                if (miRankInfo) {
                    // Determine which bucket matched (for snapshot)
                    const percentile = (miRankInfo.rank / miRankInfo.total) * 100;
                    const matchedBucket = [...weeklyConfig.miTopRewards]
                        .sort((a: IWeeklyMiTopReward, b: IWeeklyMiTopReward) => a.topPercent - b.topPercent)
                        .find((b: IWeeklyMiTopReward) => percentile <= b.topPercent);
                    if (matchedBucket) {
                        miTopPercent = matchedBucket.topPercent;
                    }
                    tixAmount = computeMiWeeklyTix(miRankInfo.rank, miRankInfo.total, gamesPlayed, weeklyConfig, modeMultiplier);
                } else {
                    // MI player not found in rank map — fallback to base MI
                    tixAmount = computeWeeklyTix(tier, subTier, gamesPlayed, weeklyConfig, modeMultiplier);
                }
            } else {
                tixAmount = computeWeeklyTix(tier, subTier, gamesPlayed, weeklyConfig, modeMultiplier);
            }

            // Tix only when amount > 0 (e.g. games threshold met). Weekly cosmetics
            // are tier-based (see computeWeeklyCosmetics / computeMiWeeklyCosmetics) and
            // must still run when tix is 0 — same pattern as runSeasonEnd.ts.
            if (tixAmount > 0) {
                // Computed solely for the ledger snapshot; the same call inside
                // computeWeeklyTix used identical arguments, so this matches tixAmount.
                const multiplier = computeMultiplier(gamesPlayed, weeklyConfig.gamesThresholds);

                const dedupKey = `weeklyRankReward:${weekId}:${userId}:${rankingKey}`;

                const miInfo = miTopPercent !== undefined ? ` top${miTopPercent}%` : '';
                if (!dryRun) {
                    try {
                        const snapshot: ITixLedgerEntry['snapshot'] = {
                            tier,
                            subTier,
                            gamesPlayed,
                            multiplier,
                            ...(miTopPercent !== undefined ? { miTopPercent } : {}),
                            ...(miRankInfo !== undefined ? { miRank: miRankInfo.rank, miTotal: miRankInfo.total } : {}),
                            ...(modeMultiplier !== 1.0 ? { modeMultiplier } : {}),
                        };
                        const walletDoc = await creditTixWithClientAsync(client, db, {
                            userId,
                            amount: tixAmount,
                            reason: TixRewardReason.WeeklyRankReward,
                            dedupKey,
                            seasonId,
                            weekId,
                            createdAt: new Date().toISOString(),
                            snapshot,
                        });
                        if (walletDoc) {
                            grantedCount++;
                            console.log(`  Granted ${tixAmount} Tix to ${userId} [${rankingKey}] (tier=${tier}, subTier=${subTier}, games=${gamesPlayed}${miInfo})`);
                        } else {
                            skippedCount++;
                        }
                    } catch (err) {
                        errorCount++;
                        console.error(`  Error granting to ${userId} [${rankingKey}]:`, err);
                    }
                } else {
                    grantedCount++;
                    console.log(`  [DRY RUN] Would grant ${tixAmount} Tix to ${userId} [${rankingKey}] (tier=${tier}, subTier=${subTier}, games=${gamesPlayed}${miInfo})`);
                }
            } else {
                skippedCount++;
            }
        }

        // --- Cosmetic grants (PR5) ---
        // Weekly cosmetics are tier-based, so granting once per rankingKey
        // would duplicate inventory items for players ranked at the same tier
        // in multiple modes. Mirror runSeasonEnd.ts: pick the best (tier,
        // subTier) across modes and grant once per player. Cosmetics are
        // cumulative — a player gets every bucket at or below their current
        // rank. MI players receive everything, including the MI bucket. For
        // MI, pick the mode with the best percentile so the player receives
        // the most exclusive bucket.
        let bestTier: RankTier | undefined;
        let bestTierIndex = -1;
        let bestSubTier: number | null = null;
        let bestMiRankInfo: { rank: number; total: number } | undefined;
        let bestMiPercentile = Number.POSITIVE_INFINITY;

        for (const rankingKey of Object.keys(rankingsMap)) {
            const entry = rankingsMap[rankingKey];
            if (!entry || entry.tier === undefined) {
                continue;
            }
            const tier = entry.tier as RankTier;
            const subTier = entry.subTier !== undefined ? entry.subTier : null;
            const tierIndex = RANK_TIER_CONFIG_INDEX[tier] ?? -1;

            // Higher tierIndex wins; within the same tier, higher subTier is
            // closer to promotion (see rankingConfig.ts pointsThreshold order).
            const subTierRank = subTier ?? 0;
            const bestSubTierRank = bestSubTier ?? 0;
            if (tierIndex > bestTierIndex || (tierIndex === bestTierIndex && subTierRank > bestSubTierRank)) {
                bestTier = tier;
                bestTierIndex = tierIndex;
                bestSubTier = subTier;
            }

            if (tier === RankTier.MasterIllumineer) {
                const mi = miRankMap.get(rankingKey)?.get(userId);
                if (mi) {
                    const pct = (mi.rank / mi.total) * 100;
                    if (pct < bestMiPercentile) {
                        bestMiPercentile = pct;
                        bestMiRankInfo = mi;
                    }
                }
            }
        }

        if (bestTier !== undefined) {
            const cosmeticItemKeys = computeWeeklyCumulativeCosmetics(bestTier, bestSubTier, bestMiRankInfo, weeklyConfig);

            for (const itemKey of cosmeticItemKeys) {
                const cosmeticDedupKey = `weeklyCosmetic:${weekId}:${userId}:${itemKey}`;
                if (!dryRun) {
                    try {
                        const result = await grantInventoryItemWithClientAsync(client, db, {
                            userId,
                            itemKey,
                            source: 'weeklyReward',
                            context: { weekId },
                            dedupKey: cosmeticDedupKey,
                            createdAt: new Date().toISOString(),
                        });
                        if (result) {
                            cosmeticsGrantedCount++;
                            console.log(`  Granted cosmetic ${itemKey} to ${userId} (tier=${bestTier}, subTier=${bestSubTier})`);
                        } else {
                            cosmeticsSkippedCount++;
                        }
                    } catch (err) {
                        errorCount++;
                        console.error(`  Cosmetic error for ${userId} item=${itemKey}:`, err);
                    }
                } else {
                    cosmeticsGrantedCount++;
                    console.log(`  [DRY RUN] Would grant cosmetic ${itemKey} to ${userId} (tier=${bestTier}, subTier=${bestSubTier})`);
                }
            }
        }
    }

    console.log('\n--- Summary ---');
    console.log(`Week:      ${weekId}`);
    console.log(`Players:   ${rankingDocs.length}`);
    console.log(`Granted:   ${grantedCount}`);
    console.log(`Skipped:   ${skippedCount}`);
    console.log(`Cosmetics granted:  ${cosmeticsGrantedCount}`);
    console.log(`Cosmetics skipped:  ${cosmeticsSkippedCount}`);
    if (errorCount > 0) {
        console.error(`Errors:    ${errorCount} (check output above)`);
    }
    console.log(dryRun ? '\n[DRY RUN] No changes were written.' : '\nWeekly rewards processing complete.');

    await client.close();
}

main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
