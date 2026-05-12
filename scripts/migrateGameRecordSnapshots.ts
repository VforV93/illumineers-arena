/**
 * migrateGameRecordSnapshots.ts — one-shot data migration.
 *
 * Rewrites stale assets.storageKey strings in
 * gameRecords.player{1,2}Snapshot.{avatar,cardback} after a catalog asset
 * path move. The mapping (old path → opaque key) is defined in
 * server/cosmetics/legacyStorageKeyMap.ts and imported here via
 * ./legacyStorageKeyMap.ts; this script resolves each opaque key
 * against the current CATALOG_items collection to find the up-to-date
 * storageKey, then rewrites the historical snapshot.
 *
 * Idempotent: re-running is a no-op (the map only contains OLD paths;
 * once a snapshot has been rewritten to the current path, no further
 * change happens).
 *
 * Usage:
 *   npm run migrate:game-snapshots                 # apply
 *   npm run migrate:game-snapshots -- --dry-run    # preview
 */

import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import { catalogCache } from '../server/cosmetics/CatalogCache';
import { LEGACY_PATH_TO_KEY } from './legacyStorageKeyMap';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI ?? '';

if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required.');
}

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');

interface Stats {
    scanned: number;
    modified: number;
    avatarFieldsUpdated: number;
    cardbackFieldsUpdated: number;
    mapEntriesActive: number;
    mapEntriesUnusable: number;
    unknownPathsSampled: string[];
}

/**
 * Resolves the OLD → CURRENT storageKey rewrite map. For each entry in the
 * legacy map, look up the catalog item by opaque key, find its current
 * assets.storageKey, and emit a rewrite if (and only if) the current path
 * differs from the old path. Unresolvable entries (catalog item missing,
 * no storageKey) are reported but skipped.
 */
export function buildRewriteMap(
    legacyMap: Record<string, string>,
    catalogLookup: (key: string) => { storageKey?: string } | undefined
): { rewrites: Map<string, string>; unusableKeys: string[] } {
    const rewrites = new Map<string, string>();
    const unusableKeys: string[] = [];

    for (const [oldPath, key] of Object.entries(legacyMap)) {
        const item = catalogLookup(key);

        if (!item || item.storageKey === undefined || item.storageKey === '') {
            unusableKeys.push(`${oldPath} → ${key} (catalog item missing or no storageKey)`);
            continue;
        }

        if (item.storageKey === oldPath) {
            // No-op: catalog still uses the same path; rewrite would be a no-op.
            continue;
        }

        rewrites.set(oldPath, item.storageKey);
    }

    return { rewrites, unusableKeys };
}

async function migrateAsync(client: MongoClient): Promise<Stats> {
    const db = client.db(MONGODB_DATABASE_NAME);

    // Refresh catalog cache so we have current storageKey values.
    await catalogCache.refreshAsync(db);

    const { rewrites, unusableKeys } = buildRewriteMap(
        LEGACY_PATH_TO_KEY,
        (key) => {
            const item = catalogCache.getByKey(key);
            return item ? { storageKey: item.assets.storageKey } : undefined;
        }
    );

    console.log(`\nRewrite map: ${rewrites.size} active entries.`);

    if (unusableKeys.length > 0) {
        console.log(`Unusable map entries (${unusableKeys.length}):`);
        for (const u of unusableKeys.slice(0, 10)) {
            console.log(`  - ${u}`);
        }
        if (unusableKeys.length > 10) {
            console.log(`  (+ ${unusableKeys.length - 10} more)`);
        }
    }

    const stats: Stats = {
        scanned: 0,
        modified: 0,
        avatarFieldsUpdated: 0,
        cardbackFieldsUpdated: 0,
        mapEntriesActive: rewrites.size,
        mapEntriesUnusable: unusableKeys.length,
        unknownPathsSampled: [],
    };
    const unknownPaths = new Set<string>();

    const collection = db.collection(COLLECTION_NAMES.GAME_RECORDS);
    const cursor = collection.find();

    while (await cursor.hasNext()) {
        const doc = await cursor.next();

        if (!doc) {
            continue;
        }

        stats.scanned += 1;

        const updates: Record<string, string> = {};

        for (const playerKey of ['player1Snapshot', 'player2Snapshot']) {
            const snapshot = doc[playerKey] as { avatar?: unknown; cardback?: unknown } | undefined;

            if (!snapshot || typeof snapshot !== 'object') {
                continue;
            }

            const oldAvatar = snapshot.avatar;

            if (typeof oldAvatar === 'string') {
                const newAvatar = rewrites.get(oldAvatar);

                if (newAvatar !== undefined) {
                    updates[`${playerKey}.avatar`] = newAvatar;
                    stats.avatarFieldsUpdated += 1;
                } else if (catalogCache.getByStorageKey(oldAvatar) === undefined) {
                    unknownPaths.add(oldAvatar);
                }
            }

            const oldCardback = snapshot.cardback;

            if (typeof oldCardback === 'string') {
                const newCardback = rewrites.get(oldCardback);

                if (newCardback !== undefined) {
                    updates[`${playerKey}.cardback`] = newCardback;
                    stats.cardbackFieldsUpdated += 1;
                } else if (catalogCache.getByStorageKey(oldCardback) === undefined) {
                    unknownPaths.add(oldCardback);
                }
            }
        }

        if (Object.keys(updates).length > 0) {
            stats.modified += 1;

            if (!DRY_RUN) {
                await collection.updateOne({ _id: doc._id }, { $set: updates });
            }
        }
    }

    stats.unknownPathsSampled = Array.from(unknownPaths)
        .sort()
        .slice(0, 20);

    return stats;
}

async function main(): Promise<void> {
    const client = new MongoClient(MONGODB_URI);

    console.log(DRY_RUN ? 'DRY RUN — no writes will be performed.' : 'Connecting to MongoDB...');

    await client.connect();

    try {
        const stats = await migrateAsync(client);

        console.log('\nGame record snapshot migration complete:');
        console.log(`  Records scanned:          ${stats.scanned}`);
        console.log(`  Records modified:         ${stats.modified}${DRY_RUN ? ' (would be modified)' : ''}`);
        console.log(`  Avatar fields updated:    ${stats.avatarFieldsUpdated}`);
        console.log(`  Cardback fields updated:  ${stats.cardbackFieldsUpdated}`);
        console.log(`  Active map entries:       ${stats.mapEntriesActive}`);
        console.log(`  Unusable map entries:     ${stats.mapEntriesUnusable}`);

        if (stats.unknownPathsSampled.length > 0) {
            console.log(`\nUnknown paths in records (no map entry, no current catalog match) — first ${stats.unknownPathsSampled.length}:`);

            for (const p of stats.unknownPathsSampled) {
                console.log(`  - ${p}`);
            }

            console.log('\n  Add entries to server/cosmetics/legacyStorageKeyMap.ts and re-run if you want these rewritten.');
        }
    } finally {
        await client.close();
        console.log('MongoDB connection closed.');
    }
}

if (require.main === module) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
