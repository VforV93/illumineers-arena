/**
 * migrateUserPrefsToInventory.ts — one-shot migration for PR4b.
 *
 * Reads every userProfiles document, maps preferences.{avatar,cardback} (which
 * may hold legacy storage paths or opaque keys) to opaque catalog keys. Items
 * whose catalog row declares non-empty roleGrants are role-perk cosmetics
 * (synthesised at read time in InventoryService.listAsync) — they are not
 * inserted into the grant ledger or items[]. Other resolved items are granted
 * as source:'default' (idempotent via dedupKey). Always sets inventory.equipped[slot]
 * and refreshes the preferences mirror to the resolved storageKey. Idempotent — safe to re-run.
 *
 * Legacy PR2 paths (e.g. common/profile-3, numeric cardback 1) are resolved via
 * server/cosmetics/legacyStorageKeyMap.ts before catalog key/storageKey lookup.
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
import type { ICatalogItem, Slot } from '../server/cosmetics/CatalogTypes';
import type { IUserInventory } from '../server/cosmetics/InventoryTypes';
import { grantInventoryItemWithClientAsync } from '../server/cosmetics/grantUtils';
import { Role } from '../server/utils/RoleUtils';
import { resolveEffectiveItem } from '../server/cosmetics/migrationHelpers';

export { resolveEffectiveItem } from '../server/cosmetics/migrationHelpers';

/** Catalog rows with roleGrants are virtual entitlements — never persist a default grant for them. */
function hasCatalogRoleGrants(item: ICatalogItem): boolean {
    const grants = item.roleGrants;
    return grants !== undefined && grants.length > 0;
}

dotenv.config();

// const MONGODB_URI = process.env.MONGODB_URI || '';
const MONGODB_URI = 'mongodb+srv://buzzzo123_db_user:pippo123@illumineers-arena-mongo.lm80ntd.mongodb.net/?appName=illumineers-arena-mongo';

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

        if (!hasCatalogRoleGrants(item)) {
            // Grant ledger + items[] push atomically (same as grantInventoryItemWithClientAsync).
            // E11000 on dedupKey returns null — idempotent re-run; avoids a successful grant insert
            // with a failed inventory push leaving the ledger ahead of items[].
            const granted = await grantInventoryItemWithClientAsync(client, db, {
                userId: user.id,
                itemKey: item.key,
                source: 'default',
                context: {},
                dedupKey,
                createdAt: now,
            });
            if (granted) {
                grantsInserted += 1;
            } else {
                grantsSkipped += 1;
            }
        }

        // Set equipped[slot] (overwrite is fine; idempotent re-runs match).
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

        // Sync preferences mirror to the resolved storageKey.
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
    await catalogCache.refreshAsync(db);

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
