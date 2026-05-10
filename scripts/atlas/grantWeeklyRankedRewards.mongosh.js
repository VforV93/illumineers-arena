/**
 * mongosh / MongoDB Compass — test driver for weekly ranked rewards.
 *
 * Same logic as `grantWeeklyRankedRewards.function.js` (Atlas), using the
 * connected `db` handle (no `context.services`).
 *
 * ---------------------------------------------------------------------------
 * MongoDB Compass
 * ---------------------------------------------------------------------------
 * 1. Connect to your cluster and open the **mongosh** tab (or “Open MongoDB Shell”).
 * 2. Run:  use illumineers-global
 * 3. Set `REWARDS_TEST_CONFIG` below (at least `dryRun: true` first).
 * 4. Paste this entire file into the shell and press Enter — or load it:
 *      load("/absolute/path/to/grantWeeklyRankedRewards.mongosh.js")
 *
 * Runs as one async IIFE (mongosh `--file` scripts are not ES modules, so
 * top-level `await` is invalid and causes parse errors). The final `.catch`
 * handles fatal errors when connecting with `--file`.
 * ---------------------------------------------------------------------------
 * mongosh CLI
 * ---------------------------------------------------------------------------
 *   mongosh "mongodb+srv://USER:PASS@cluster.mongodb.net/illumineers-global" \
 *     --file scripts/atlas/grantWeeklyRankedRewards.mongosh.js
 *
 * Optional week override via global (before load):
 *   globalThis.REWARDS_WEEK_ID = "2026-W18"
 *
 * Keep in sync with: scripts/atlas/grantWeeklyRankedRewards.function.js
 */

// ============ EDIT BEFORE RUN (Compass: change here, then paste / load) ============
const REWARDS_TEST_CONFIG = {
    /** When true, no writes — only prints what would happen (like ts --dry-run). */
    dryRun: true,

    /** null = previous completed ISO week (Mon–Sun UTC), same as Atlas default. */
    weekId: null,
};
// ====================================================================================

(async () => {
    const EXPECTED_DB = 'illumineers-global';

    const COL_RANKING_CONFIG = 'RANK_rankingConfig';
    const COL_PLAYER_RANKINGS = 'RANK_playerRankings';
    const COL_GAME_RECORDS = 'gameRecords';
    const COL_TIX_WALLETS = 'TIX_wallets';
    const COL_TIX_LEDGER = 'TIX_ledger';
    const COL_INV_GRANTS = 'INV_grants';
    const COL_INV_USER = 'INV_userInventories';

    const TIX_REASON_WEEKLY_RANK = 'weeklyRankReward';
    const MASTER_TIER = 'Master Illumineer';

    const dryRun = REWARDS_TEST_CONFIG.dryRun === true;
    const weekIdOverride =
        typeof globalThis !== 'undefined' && globalThis.REWARDS_WEEK_ID != null
            ? String(globalThis.REWARDS_WEEK_ID)
            : REWARDS_TEST_CONFIG.weekId;

    if (typeof db === 'undefined' || !db || !db.getName) {
        throw new Error('No `db` in scope. Run inside mongosh after connecting (Compass mongosh tab).');
    }
    if (db.getName() !== EXPECTED_DB) {
        throw new Error(
            `Wrong database "${db.getName()}". Run: use ${EXPECTED_DB}`
        );
    }

    function isDupKey(err) {
        if (!err || typeof err !== 'object') {
            return false;
        }
        const c = err.code ?? err.errorCode;
        return c === 11000 || c === '11000' || String(c) === 'DuplicateKey';
    }

    function getOptionalWeekIdFromTrigger(ev) {
        if (!ev || typeof ev !== 'object') {
            return null;
        }
        if (typeof ev.weekId === 'string' && (/^\d{4}-W\d{2}$/).test(ev.weekId)) {
            return ev.weekId;
        }
        if (ev.fullDocument && typeof ev.fullDocument.weekId === 'string') {
            return ev.fullDocument.weekId;
        }
        return null;
    }

    function dateToIsoWeekId(monday) {
        const year = monday.getUTCFullYear();
        const startOfYear = new Date(Date.UTC(year, 0, 1));
        const dayOfYear = Math.floor((monday.getTime() - startOfYear.getTime()) / 86400000);
        const startDow = startOfYear.getUTCDay();
        const isoStartDow = startDow === 0 ? 6 : startDow - 1;
        const weekNum = Math.ceil((dayOfYear + isoStartDow + 1) / 7);
        return `${year}-W${String(weekNum).padStart(2, '0')}`;
    }

    function getPreviousWeekId(now) {
        const d = now || new Date();
        const dayOfWeek = d.getUTCDay();
        const daysToLastMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        const currentMonday = new Date(d);
        currentMonday.setUTCDate(d.getUTCDate() - daysToLastMonday);
        currentMonday.setUTCHours(0, 0, 0, 0);
        const prevMonday = new Date(currentMonday);
        prevMonday.setUTCDate(currentMonday.getUTCDate() - 7);
        return dateToIsoWeekId(prevMonday);
    }

    function weekIdToDateRange(weekId) {
        const match = (/^(\d{4})-W(\d{2})$/).exec(weekId);
        if (!match) {
            throw new Error(`Invalid weekId format: ${weekId}. Expected YYYY-Www`);
        }
        const year = parseInt(match[1], 10);
        const week = parseInt(match[2], 10);
        const jan4 = new Date(Date.UTC(year, 0, 4));
        const jan4Dow = jan4.getUTCDay();
        const isoJan4Dow = jan4Dow === 0 ? 6 : jan4Dow - 1;
        const week1Monday = new Date(jan4);
        week1Monday.setUTCDate(jan4.getUTCDate() - isoJan4Dow);
        const targetMonday = new Date(week1Monday);
        targetMonday.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7);
        const targetSunday = new Date(targetMonday);
        targetSunday.setUTCDate(targetMonday.getUTCDate() + 6);
        targetSunday.setUTCHours(23, 59, 59, 999);
        return [targetMonday.toISOString(), targetSunday.toISOString()];
    }

    function tierToIndex(tier) {
        const m = {
            'Ink Initiate': 0,
            'Glimmer Caller': 1,
            'Lore Seeker': 2,
            'Illuminary Adept': 3,
            'Master Illumineer': 4,
        };
        return m[tier];
    }

    function computeMultiplier(gamesPlayed, thresholds) {
        let multiplier = 0;
        let found = false;
        for (const bracket of thresholds || []) {
            if (gamesPlayed >= bracket.minGames) {
                multiplier = bracket.multiplier;
                found = true;
            }
        }
        return found ? multiplier : 0;
    }

    function computeWeeklyTix(tier, subTier, gamesPlayed, weeklyConfig, modeMultiplier) {
        const mm = modeMultiplier != null ? modeMultiplier : 1.0;
        const tierIndex = tierToIndex(tier);
        if (tierIndex === undefined) {
            return 0;
        }
        const entry = (weeklyConfig.tixByTierAndSubTier || []).find(
            (e) => e.tier === tierIndex && e.subTier === subTier
        );
        if (!entry) {
            return 0;
        }
        const mult = computeMultiplier(gamesPlayed, weeklyConfig.gamesThresholds);
        if (mult === 0) {
            return 0;
        }
        return Math.floor(entry.tix * mult * mm);
    }

    function computeMiWeeklyTix(rank, total, gamesPlayed, weeklyConfig, modeMultiplier) {
        const mm = modeMultiplier != null ? modeMultiplier : 1.0;
        const miTopRewards = weeklyConfig.miTopRewards;
        if (!miTopRewards || miTopRewards.length === 0) {
            return computeWeeklyTix(MASTER_TIER, null, gamesPlayed, weeklyConfig, mm);
        }
        const percentile = (rank / total) * 100;
        const sorted = miTopRewards.slice().sort((a, b) => a.topPercent - b.topPercent);
        const bucket = sorted.find((rw) => percentile <= rw.topPercent);
        if (!bucket) {
            return computeWeeklyTix(MASTER_TIER, null, gamesPlayed, weeklyConfig, mm);
        }
        const mult = computeMultiplier(gamesPlayed, weeklyConfig.gamesThresholds);
        if (mult === 0) {
            return 0;
        }
        return Math.floor(bucket.tix * mult * mm);
    }

    function lookupModeMultiplier(rankingKey, weeklyConfig) {
        if (!weeklyConfig.modeMultipliers) {
            return 1.0;
        }
        const parts = (rankingKey || '').split(':');
        const mode = parts.length ? parts[parts.length - 1] : '';
        return weeklyConfig.modeMultipliers[mode] ?? 1.0;
    }

    function computeWeeklyCosmetics(tier, subTier, weeklyConfig) {
        if (!weeklyConfig.cosmeticsByTierAndSubTier) {
            return [];
        }
        const tierIndex = tierToIndex(tier);
        if (tierIndex === undefined) {
            return [];
        }
        const entry = weeklyConfig.cosmeticsByTierAndSubTier.find(
            (e) => e.tier === tierIndex && e.subTier === subTier
        );
        return entry && entry.itemKeys ? entry.itemKeys : [];
    }

    function computeMiWeeklyCosmetics(rank, total, weeklyConfig) {
        const miCosmetics = weeklyConfig.miCosmetics;
        if (!miCosmetics || miCosmetics.length === 0) {
            return computeWeeklyCosmetics(MASTER_TIER, null, weeklyConfig);
        }
        const percentile = (rank / total) * 100;
        const sorted = miCosmetics.slice().sort((a, b) => a.topPercent - b.topPercent);
        const bucket = sorted.find((rw) => percentile <= rw.topPercent);
        if (!bucket) {
            return computeWeeklyCosmetics(MASTER_TIER, null, weeklyConfig);
        }
        return bucket.itemKeys || [];
    }

    async function creditTix(entry) {
        if (dryRun) {
            print(
                `[DRY RUN] Would credit ${entry.amount} Tix → ${entry.userId} ` +
                `dedup=${entry.dedupKey}`
            );
            return true;
        }
        const wallets = db.getCollection(COL_TIX_WALLETS);
        const ledger = db.getCollection(COL_TIX_LEDGER);
        const walletDoc = await wallets.findOne({ userId: entry.userId });
        const currentBalance = walletDoc && walletDoc.tixBalance != null ? walletDoc.tixBalance : 0;
        const balanceAfter = currentBalance + entry.amount;
        try {
            await ledger.insertOne({ ...entry, balanceAfter });
            await wallets.findOneAndUpdate(
                { userId: entry.userId },
                {
                    $inc: { tixBalance: entry.amount },
                    $set: { updatedAt: entry.createdAt },
                    $setOnInsert: { userId: entry.userId },
                },
                { upsert: true }
            );
            return true;
        } catch (err) {
            if (isDupKey(err)) {
                return false;
            }
            throw err;
        }
    }

    async function grantInventoryItem(grant) {
        if (dryRun) {
            print(
                `[DRY RUN] Would grant cosmetic ${grant.itemKey} → ${grant.userId} ` +
                `dedup=${grant.dedupKey}`
            );
            return true;
        }
        const grants = db.getCollection(COL_INV_GRANTS);
        const inv = db.getCollection(COL_INV_USER);
        const item = {
            itemKey: grant.itemKey,
            source: grant.source,
            grantedAt: grant.createdAt,
            context: grant.context,
            dedupKey: grant.dedupKey,
        };
        try {
            await grants.insertOne(grant);
            await inv.updateOne(
                { userId: grant.userId },
                {
                    $push: { items: item },
                    $set: { updatedAt: grant.createdAt },
                    $setOnInsert: { userId: grant.userId, equipped: {} },
                },
                { upsert: true }
            );
            return true;
        } catch (err) {
            if (isDupKey(err)) {
                return false;
            }
            throw err;
        }
    }

    const shellWeekId =
        weekIdOverride && (/^\d{4}-W\d{2}$/).test(weekIdOverride) ? weekIdOverride : null;
    const weekId = getOptionalWeekIdFromTrigger(null) || shellWeekId || getPreviousWeekId(new Date());
    const [weekStart, weekEnd] = weekIdToDateRange(weekId);
    const createdAt = new Date().toISOString();

    print(
        `\nWeekly ranked rewards — week ${weekId} (${weekStart.slice(0, 10)} → ${weekEnd.slice(0, 10)})` +
        (dryRun ? ' [DRY RUN]' : ' [WRITES ENABLED]')
    );

    const configDocs = await db
        .getCollection(COL_RANKING_CONFIG)
        .find({ isActive: true })
        .sort({ version: -1 })
        .limit(1)
        .toArray();

    const config = configDocs[0];
    if (!config) {
        print('ERROR: No active ranking config found. Aborting.');
        return { ok: false, error: 'no_active_ranking_config' };
    }

    const weeklyConfig = config.weeklyRewardConfig;
    if (!weeklyConfig || !weeklyConfig.enabled) {
        print('Weekly reward config is disabled or missing. Nothing to do.');
        return { ok: true, skipped: true, reason: 'weekly_rewards_disabled', dryRun };
    }

    const seasonId = `${config.setId}:v${config.version}`;
    const eligibleTypes = weeklyConfig.eligibleMatchmakingTypes || [];

    const rankingDocs = await db.getCollection(COL_PLAYER_RANKINGS).find({})
        .toArray();

    const miRankMap = new Map();

    if (weeklyConfig.miTopRewards && weeklyConfig.miTopRewards.length > 0) {
        const allRankingKeys = new Set();
        for (const doc of rankingDocs) {
            for (const key of Object.keys(doc.rankings || {})) {
                allRankingKeys.add(key);
            }
        }

        for (const rankingKey of allRankingKeys) {
            const isMasterField = `rankings.${rankingKey}.isMasterIllumineer`;
            const ratingField = `rankings.${rankingKey}.mmr.rating`;
            const filter = {};
            filter[isMasterField] = true;

            const projection = { userId: 1 };
            projection[ratingField] = 1;

            const miPlayers = await db
                .getCollection(COL_PLAYER_RANKINGS)
                .find(filter, projection)
                .toArray();

            if (miPlayers.length === 0) {
                continue;
            }

            const total = miPlayers.length;
            const sorted = miPlayers
                .map((p) => ({
                    userId: p.userId,
                    rating: (() => {
                        const r = p.rankings && p.rankings[rankingKey];
                        return r && r.mmr && r.mmr.rating != null ? r.mmr.rating : 0;
                    })(),
                }))
                .sort((a, b) => b.rating - a.rating);

            const keyMap = new Map();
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

    let grantedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    let cosmeticsGrantedCount = 0;
    let cosmeticsSkippedCount = 0;

    const gameCol = db.getCollection(COL_GAME_RECORDS);

    for (const playerRanking of rankingDocs) {
        const userId = playerRanking.userId;
        const rankingsMap = playerRanking.rankings || {};

        for (const rankingKey of Object.keys(rankingsMap)) {
            const entry = rankingsMap[rankingKey];
            if (!entry || entry.tier === undefined) {
                continue;
            }

            const tier = entry.tier;
            const subTier = entry.subTier !== undefined ? entry.subTier : null;

            const gamesPlayed = await gameCol.countDocuments({
                $or: [{ player1Id: userId }, { player2Id: userId }],
                matchmakingType: { $in: eligibleTypes },
                endedAt: { $gte: weekStart, $lte: weekEnd },
            });

            let tixAmount;
            let miTopPercent;
            let miRankInfo;

            const modeMultiplier = lookupModeMultiplier(rankingKey, weeklyConfig);

            if (tier === MASTER_TIER && weeklyConfig.miTopRewards && weeklyConfig.miTopRewards.length > 0) {
                miRankInfo = miRankMap.get(rankingKey) && miRankMap.get(rankingKey).get(userId);
                if (miRankInfo) {
                    const percentile = (miRankInfo.rank / miRankInfo.total) * 100;
                    const matchedBucket = weeklyConfig.miTopRewards
                        .slice()
                        .sort((a, b) => a.topPercent - b.topPercent)
                        .find((rw) => percentile <= rw.topPercent);
                    if (matchedBucket) {
                        miTopPercent = matchedBucket.topPercent;
                    }
                    tixAmount = computeMiWeeklyTix(
                        miRankInfo.rank,
                        miRankInfo.total,
                        gamesPlayed,
                        weeklyConfig,
                        modeMultiplier
                    );
                } else {
                    tixAmount = computeWeeklyTix(tier, subTier, gamesPlayed, weeklyConfig, modeMultiplier);
                }
            } else {
                tixAmount = computeWeeklyTix(tier, subTier, gamesPlayed, weeklyConfig, modeMultiplier);
            }

            if (tixAmount === 0) {
                skippedCount++;
                continue;
            }

            const multiplier = computeMultiplier(gamesPlayed, weeklyConfig.gamesThresholds);
            const dedupKey = `weeklyRankReward:${weekId}:${userId}:${rankingKey}`;

            const snapshot = {
                tier,
                subTier,
                gamesPlayed,
                multiplier,
                ...(miTopPercent !== undefined ? { miTopPercent } : {}),
                ...(miRankInfo !== undefined
                    ? { miRank: miRankInfo.rank, miTotal: miRankInfo.total }
                    : {}),
                ...(modeMultiplier !== 1.0 ? { modeMultiplier } : {}),
            };

            try {
                const walletOk = await creditTix({
                    userId,
                    amount: tixAmount,
                    reason: TIX_REASON_WEEKLY_RANK,
                    dedupKey,
                    seasonId,
                    weekId,
                    createdAt,
                    snapshot,
                });
                if (walletOk) {
                    grantedCount++;
                } else {
                    skippedCount++;
                }
            } catch (err) {
                errorCount++;
                print(`Error granting Tix to ${userId} [${rankingKey}]: ${err.message || err}`);
            }

            let cosmeticItemKeys;
            if (tier === MASTER_TIER && miRankInfo !== undefined) {
                cosmeticItemKeys = computeMiWeeklyCosmetics(miRankInfo.rank, miRankInfo.total, weeklyConfig);
            } else {
                cosmeticItemKeys = computeWeeklyCosmetics(tier, subTier, weeklyConfig);
            }

            for (const itemKey of cosmeticItemKeys) {
                const cosmeticDedupKey = `weeklyCosmetic:${rankingKey}:${weekId}:${userId}:${itemKey}`;
                try {
                    const ok = await grantInventoryItem({
                        userId,
                        itemKey,
                        source: 'weeklyReward',
                        context: { rankingKey, weekId },
                        dedupKey: cosmeticDedupKey,
                        createdAt,
                    });
                    if (ok) {
                        cosmeticsGrantedCount++;
                    } else {
                        cosmeticsSkippedCount++;
                    }
                } catch (err) {
                    errorCount++;
                    print(
                        `Cosmetic error for ${userId} [${rankingKey}] item=${itemKey}: ${err.message || err}`
                    );
                }
            }
        }
    }

    const summary = {
        ok: true,
        dryRun,
        weekId,
        weekStart: weekStart.slice(0, 10),
        weekEnd: weekEnd.slice(0, 10),
        players: rankingDocs.length,
        grantedCount,
        skippedCount,
        cosmeticsGrantedCount,
        cosmeticsSkippedCount,
        errorCount,
    };
    print('\nWeekly rewards summary:');
    printjson(summary);
    return summary;
})().catch((e) => {
    print(`FATAL: ${e && e.message ? e.message : e}`);
    if (typeof quit === 'function') {
        quit(1);
    }
});
