/**
 * runSeasonEnd.ts
 *
 * Batch script: end-of-season processing.
 *
 * Steps performed (in order):
 *   1. Load the current active ranking config and derive the seasonId.
 *   2. Guard: abort if season history already exists for this seasonId (idempotent).
 *   3. Grant season-end Tix rewards to every player who has at least one
 *      ranking entry with a recorded tier.
 *   4. Snapshot each player's final rankings into RANK_seasonHistory.
 *   5. Apply soft-reset to all player ranking entries and write them back.
 *   6. Deactivate the current ranking config (isActive = false).
 *
 * Usage:
 *   ts-node scripts/runSeasonEnd.ts [--dry-run]
 *
 * --dry-run  Print what would happen without writing anything to the database.
 *
 * IMPORTANT: Run this script exactly once per season. The idempotency guard
 * (step 2) prevents accidental re-runs, but you should still treat this as a
 * one-shot operation and verify the output before committing.
 */

import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import type {
    IPlayerRankingEntity,
    IRankingConfigEntity,
    ISeasonHistoryEntry,
} from '../server/services/MongoDBInterfaces';
import { TixRewardReason } from '../server/wallet/WalletTypes';
import { creditTixWithClientAsync } from '../server/wallet/WalletUtils';
import { computeSeasonEndTix, applySoftReset, computeSeasonEndCosmetics } from '../server/ranking/RewardService';
import { grantInventoryItemWithClientAsync } from '../server/cosmetics/grantUtils';
import { RankTier } from '../server/ranking/rankingEnums';
import type { IRankingEntry } from '../server/ranking/RankingTypes';
import type { ITierDefinition } from '../server/ranking/rankingEnums';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI ?? '';
if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required.');
}

// ---------------------------------------------------------------------------
// CLI argument parsing
// ---------------------------------------------------------------------------

function parseArgs(): { dryRun: boolean } {
    const args = process.argv.slice(2);
    return { dryRun: args.includes('--dry-run') };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
    const { dryRun } = parseArgs();

    if (dryRun) {
        console.log('\n[DRY RUN] No changes will be written to the database.\n');
    }

    console.log('Season End Processing\n');

    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    const db = client.db(MONGODB_DATABASE_NAME);

    // Ensure dedupKey unique index exists. MongoDBService creates this on server
    // startup, but scripts run independently and must not rely on the server
    // having started first. createIndex is idempotent — no-op if already present.
    await db.collection(COLLECTION_NAMES.TIX_LEDGER).createIndex({ dedupKey: 1 }, { unique: true });
    await db.collection(COLLECTION_NAMES.INV_GRANTS).createIndex({ dedupKey: 1 }, { unique: true });

    // ------------------------------------------------------------------
    // Step 1: Load active ranking config
    // ------------------------------------------------------------------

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

    const seasonId = `${config.setId}:v${config.version}`;
    const tierProgression = config.RANK_tierProgression as ITierDefinition[];
    const seasonConfig = config.seasonConfig;
    const seasonEndRewardConfig = seasonConfig?.endReward;

    console.log(`Season ID:    ${seasonId}`);
    console.log(`Config v${config.version}, setId=${config.setId}`);
    console.log(`Season-end reward: ${seasonEndRewardConfig?.enabled ? 'enabled' : 'disabled/not configured'}`);

    // ------------------------------------------------------------------
    // Step 2: Idempotency guard — abort if season already processed
    // ------------------------------------------------------------------

    const alreadyProcessed = await db
        .collection(COLLECTION_NAMES.RANK_SEASON_HISTORY)
        .countDocuments({ seasonId }, { limit: 1 });

    if (alreadyProcessed > 0) {
        console.log(`\nSeason ${seasonId} has already been processed (history records exist). Aborting.`);
        await client.close();
        return;
    }

    // ------------------------------------------------------------------
    // Step 3 + 4 + 5: Process each player
    // ------------------------------------------------------------------

    const rankingDocs = await db
        .collection(COLLECTION_NAMES.PLAYER_RANKINGS)
        .find({})
        .toArray() as unknown as IPlayerRankingEntity[];

    console.log(`\nProcessing ${rankingDocs.length} player ranking documents...\n`);

    const snapshotAt = new Date().toISOString();
    let tixGranted = 0;
    let tixSkipped = 0;
    let snapshotsSaved = 0;
    let resetsApplied = 0;
    let errors = 0;
    let cosmeticsGranted = 0;
    let cosmeticsSkipped = 0;

    for (const playerRanking of rankingDocs) {
        const userId = playerRanking.userId;
        const rankings = playerRanking.rankings as Record<string, IRankingEntry | undefined>;

        // -----------------------------------------------------------------
        // Step 3: Grant season-end Tix reward (once per player, uses the
        // highest-value tier across all ranking keys)
        // -----------------------------------------------------------------
        if (seasonEndRewardConfig?.enabled) {
            // Find the highest tier the player holds across all ranking keys
            const tierValues: Record<RankTier, number> = {
                [RankTier.InkInitiate]: 0,
                [RankTier.GlimmerCaller]: 1,
                [RankTier.LoreSeeker]: 2,
                [RankTier.IlluminaryAdept]: 3,
                [RankTier.MasterIllumineer]: 4,
            };

            let highestTierValue = -1;
            let highestTier: RankTier = RankTier.InkInitiate;
            for (const entry of Object.values(rankings)) {
                if (entry?.tier !== undefined) {
                    const tv = tierValues[entry.tier as RankTier] ?? 0;
                    if (tv > highestTierValue) {
                        highestTierValue = tv;
                        highestTier = entry.tier as RankTier;
                    }
                }
            }

            if (highestTierValue >= 0) {
                const tixAmount = computeSeasonEndTix(highestTier, seasonEndRewardConfig);
                const dedupKey = `seasonEndReward:${seasonId}:${userId}`;

                if (tixAmount > 0) {
                    if (!dryRun) {
                        try {
                            const granted = await creditTixWithClientAsync(client, db, {
                                userId,
                                amount: tixAmount,
                                reason: TixRewardReason.SeasonEndReward,
                                dedupKey,
                                seasonId,
                                createdAt: new Date().toISOString(),
                            });
                            if (granted) {
                                tixGranted++;
                                console.log(`  Tix: granted ${tixAmount} to ${userId} (tier=${highestTier})`);
                            } else {
                                tixSkipped++;
                            }
                        } catch (err) {
                            errors++;
                            console.error(`  Tix error for ${userId}:`, err);
                        }
                    } else {
                        tixGranted++;
                        console.log(`  [DRY RUN] Would grant ${tixAmount} Tix to ${userId} (tier=${highestTier})`);
                    }
                } else {
                    tixSkipped++;
                }

                // --- Cosmetic grants (PR5) ---
                const cosmeticItemKeys = computeSeasonEndCosmetics(highestTier, seasonEndRewardConfig);
                for (const itemKey of cosmeticItemKeys) {
                    const cosmeticDedupKey = `seasonCosmetic:${seasonId}:${userId}:${itemKey}`;
                    if (!dryRun) {
                        try {
                            const granted = await grantInventoryItemWithClientAsync(client, db, {
                                userId,
                                itemKey,
                                source: 'seasonReward',
                                context: { seasonId },
                                dedupKey: cosmeticDedupKey,
                                createdAt: new Date().toISOString(),
                            });
                            if (granted) {
                                cosmeticsGranted++;
                                console.log(`  Cosmetic: granted ${itemKey} to ${userId} (tier=${highestTier})`);
                            } else {
                                cosmeticsSkipped++;
                            }
                        } catch (err) {
                            errors++;
                            console.error(`  Cosmetic error for ${userId} item=${itemKey}:`, err);
                        }
                    } else {
                        cosmeticsGranted++;
                        console.log(`  [DRY RUN] Would grant cosmetic ${itemKey} to ${userId} (tier=${highestTier})`);
                    }
                }
            }
        }

        // -----------------------------------------------------------------
        // Step 4: Snapshot current rankings
        // -----------------------------------------------------------------
        const historyEntry: ISeasonHistoryEntry = {
            userId,
            seasonId,
            snapshotAt,
            finalRankings: rankings as Record<string, unknown>,
        };

        if (!dryRun) {
            try {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                await db.collection(COLLECTION_NAMES.RANK_SEASON_HISTORY).insertOne(historyEntry as any);
                snapshotsSaved++;
            } catch (err: unknown) {
                if (
                    typeof err === 'object' &&
                    err !== null &&
                    'code' in err &&
                    (err as Record<string, unknown>).code === 11000
                ) {
                    // Already exists — idempotent, skip
                    snapshotsSaved++;
                } else {
                    errors++;
                    console.error(`  Snapshot error for ${userId}:`, err);
                }
            }
        } else {
            snapshotsSaved++;
            console.log(`  [DRY RUN] Would snapshot rankings for ${userId}`);
        }

        // -----------------------------------------------------------------
        // Step 5: Apply soft-reset to all ranking entries
        // -----------------------------------------------------------------
        const resetRankings: Record<string, IRankingEntry> = {};
        for (const [key, entry] of Object.entries(rankings)) {
            if (entry) {
                resetRankings[key] = applySoftReset(entry as IRankingEntry, tierProgression);
            }
        }

        if (!dryRun) {
            try {
                await db.collection(COLLECTION_NAMES.PLAYER_RANKINGS).updateOne(
                    { userId },
                    { $set: { rankings: resetRankings, updatedAt: snapshotAt } }
                );
                resetsApplied++;
            } catch (err) {
                errors++;
                console.error(`  Soft-reset error for ${userId}:`, err);
            }
        } else {
            resetsApplied++;
            console.log(`  [DRY RUN] Would apply soft-reset to ${userId}`);
        }
    }

    // ------------------------------------------------------------------
    // Step 6: Deactivate the current ranking config
    // ------------------------------------------------------------------
    if (!dryRun) {
        await db
            .collection(COLLECTION_NAMES.RANKING_CONFIG)
            .updateOne({ isActive: true }, { $set: { isActive: false } });
        console.log(`\nDeactivated ranking config v${config.version}.`);
    } else {
        console.log(`\n[DRY RUN] Would deactivate ranking config v${config.version}.`);
    }

    // ------------------------------------------------------------------
    // Summary
    // ------------------------------------------------------------------
    console.log('\n--- Summary ---');
    console.log(`Season:          ${seasonId}`);
    console.log(`Players:         ${rankingDocs.length}`);
    console.log(`Tix granted:     ${tixGranted}`);
    console.log(`Tix skipped:     ${tixSkipped}`);
    console.log(`Cosmetics granted:  ${cosmeticsGranted}`);
    console.log(`Cosmetics skipped:  ${cosmeticsSkipped}`);
    console.log(`Snapshots saved: ${snapshotsSaved}`);
    console.log(`Resets applied:  ${resetsApplied}`);
    if (errors > 0) {
        console.error(`Errors:          ${errors} (check output above)`);
    }
    console.log(dryRun ? '\n[DRY RUN] No changes were written.' : '\nSeason end processing complete.');

    await client.close();
}

main().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
});
