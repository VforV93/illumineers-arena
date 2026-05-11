/**
 * migrateUserPrefsToInventory.ts — one-shot migration for PR4b.
 *
 * Reads every userProfiles document, maps preferences.{avatar,cardback} (which
 * may hold legacy storage paths or opaque keys) to opaque catalog keys, grants
 * each as source:'default' (idempotent via dedupKey), sets
 * inventory.equipped[slot], and refreshes the preferences mirror to the
 * resolved storageKey. Idempotent — safe to re-run.
 *
 * Falls back to firstEquippable() when the stored value cannot be matched
 * against the catalog (e.g. asset removed) so users always end up with a
 * usable equipped state for their role.
 */

import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import { catalogCache } from '../server/cosmetics/CatalogCache';
import type { Slot } from '../server/cosmetics/CatalogTypes';
import type { IInventoryItem, IUserInventory } from '../server/cosmetics/InventoryTypes';
import { Role } from '../server/utils/RoleUtils';
import { resolveEffectiveItem } from '../server/cosmetics/migrationHelpers';

export { resolveEffectiveItem } from '../server/cosmetics/migrationHelpers';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required.');
}

interface UserProfileSlim {
    id: string;
    role?: Role;
    preferences?: {
        avatar?: string;
        cardback?: string;
    };
}

export interface IMigrationStats {
    usersProcessed: number;
    grantsInserted: number;
    grantsSkippedDuplicate: number;
    equipsSet: number;
    fallbacksUsed: number;
}

export async function migrateUserAsync(
    client: MongoClient,
    user: UserProfileSlim
): Promise<{ grantsInserted: number; grantsSkipped: number; equipsSet: number; fallbacksUsed: number }> {
    const db = client.db(MONGODB_DATABASE_NAME);
    const role = user.role ?? Role.Common;
    const slots: Slot[] = ['avatar', 'cardback'];

    let grantsInserted = 0;
    let grantsSkipped = 0;
    let equipsSet = 0;
    let fallbacksUsed = 0;

    for (const slot of slots) {
        const stored = user.preferences?.[slot];
        const { item, usedFallback } = resolveEffectiveItem(stored, slot, role);
        if (!item) {
            continue;
        }
        if (usedFallback) {
            fallbacksUsed += 1;
        }

        const dedupKey = `default:${user.id}:${item.key}`;
        const now = new Date().toISOString();

        // 1. Insert grant ledger entry; E11000 means it's already migrated for this user.
        try {
            await db.collection(COLLECTION_NAMES.INV_GRANTS).insertOne({
                userId: user.id,
                itemKey: item.key,
                source: 'default',
                context: {},
                dedupKey,
                createdAt: now,
            });
            grantsInserted += 1;

            // 2. Push the corresponding inventory item into items[].
            const inventoryItem: IInventoryItem = {
                itemKey: item.key,
                source: 'default',
                grantedAt: now,
                context: {},
                dedupKey,
            };
            await db.collection<IUserInventory>(COLLECTION_NAMES.INV_USER_INVENTORIES).updateOne(
                { userId: user.id },
                {
                    $push: { items: inventoryItem },
                    $set: { updatedAt: now },
                    $setOnInsert: {
                        userId: user.id,
                        equipped: {},
                    },
                },
                { upsert: true }
            );
        } catch (err: unknown) {
            if (typeof err === 'object' && err !== null && 'code' in err && (err as Record<string, unknown>).code === 11000) {
                grantsSkipped += 1;
            } else {
                throw err;
            }
        }

        // 3. Set equipped[slot] (overwrite is fine; idempotent re-runs match).
        await db.collection<IUserInventory>(COLLECTION_NAMES.INV_USER_INVENTORIES).updateOne(
            { userId: user.id },
            {
                $set: {
                    [`equipped.${slot}`]: item.key,
                    updatedAt: now,
                },
                $setOnInsert: {
                    userId: user.id,
                    items: [],
                },
            },
            { upsert: true }
        );
        equipsSet += 1;

        // 4. Sync preferences mirror to the resolved storageKey.
        const storageKey = item.assets.storageKey;
        if (storageKey !== undefined) {
            await db.collection(COLLECTION_NAMES.USER_PROFILES).updateOne(
                { id: user.id },
                { $set: { [`preferences.${slot}`]: storageKey } }
            );
        }
    }

    return { grantsInserted, grantsSkipped, equipsSet, fallbacksUsed };
}

export async function migrateAllAsync(client: MongoClient): Promise<IMigrationStats> {
    const db = client.db(MONGODB_DATABASE_NAME);
    await catalogCache.refreshAsync();

    const stats: IMigrationStats = {
        usersProcessed: 0,
        grantsInserted: 0,
        grantsSkippedDuplicate: 0,
        equipsSet: 0,
        fallbacksUsed: 0,
    };

    const cursor = db.collection<UserProfileSlim>(COLLECTION_NAMES.USER_PROFILES).find();
    while (await cursor.hasNext()) {
        const user = await cursor.next();
        if (!user) {
            continue;
        }
        const result = await migrateUserAsync(client, user);
        stats.usersProcessed += 1;
        stats.grantsInserted += result.grantsInserted;
        stats.grantsSkippedDuplicate += result.grantsSkipped;
        stats.equipsSet += result.equipsSet;
        stats.fallbacksUsed += result.fallbacksUsed;
    }

    return stats;
}

async function main(): Promise<void> {
    const client = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();
    try {
        const stats = await migrateAllAsync(client);
        console.log('\nMigration complete:');
        console.log(`  Users processed:     ${stats.usersProcessed}`);
        console.log(`  Grants inserted:     ${stats.grantsInserted}`);
        console.log(`  Grants skipped:      ${stats.grantsSkippedDuplicate} (already migrated)`);
        console.log(`  Equips set:          ${stats.equipsSet}`);
        console.log(`  Fallbacks used:      ${stats.fallbacksUsed}`);
    } finally {
        await client.close();
        console.log('MongoDB connection closed.');
    }
}

// Only run when invoked directly, not when imported by tests.
if (require.main === module) {
    main().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
