/**
 * seedCosmetics.ts — PR3b (Phase 1)
 *
 * Idempotent seed orchestrator for the cosmetics stack.
 * Covers CATALOG_rarityPrices, CATALOG_items and SHOP_rotations.
 *
 * Usage:
 *   npm run seed:cosmetics            # full seed (default)
 *   npm run seed:cosmetics:verify     # read-back only, no writes; exits non-zero on failure
 */

import * as dotenv from 'dotenv';
import type { Db } from 'mongodb';
import { MongoClient } from 'mongodb';
import process from 'process';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import { CatalogItemRarity } from '../server/cosmetics/CatalogTypes';
import { DEFAULT_CATALOG_RARITY_PRICE_TIX } from '../server/cosmetics/catalogRarityDefaults';
import { buildDefaultCatalog } from '../server/data/defaultCatalog';
import { buildDefaultShopRotation } from '../server/data/defaultShopRotation';
import type { ICatalogItemSeed } from '../server/data/defaultCatalog';
import type { IShopRotationSeed } from '../server/data/defaultShopRotation';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
    throw new Error(
        'MONGODB_URI environment variable is required. ' +
        'Set it to a full MongoDB connection URI including credentials.'
    );
}

// ---------------------------------------------------------------------------
// CLI flag parsing
// ---------------------------------------------------------------------------

const args = process.argv.slice(2);
const VERIFY_ONLY = args.includes('--verify');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function padRight(s: string, n: number): string {
    return s.padEnd(n, ' ');
}

function countBySlot(items: ICatalogItemSeed[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const item of items) {
        counts.set(item.slot, (counts.get(item.slot) ?? 0) + 1);
    }
    return counts;
}

async function seedCatalogRarityPrices(db: Db, nowIso: string): Promise<void> {
    const coll = db.collection(COLLECTION_NAMES.CATALOG_RARITY_PRICES);
    for (const [rarityKey, price] of Object.entries(DEFAULT_CATALOG_RARITY_PRICE_TIX)) {
        const rarity = rarityKey as CatalogItemRarity;
        await coll.updateOne(
            { rarity },
            { $set: { rarity, priceTix: price, updatedAt: nowIso } },
            { upsert: true }
        );
    }
    await coll.updateOne(
        { rarity: CatalogItemRarity.Iconic },
        { $set: { rarity: CatalogItemRarity.Iconic, priceTix: null, updatedAt: nowIso } },
        { upsert: true }
    );
}

// ---------------------------------------------------------------------------
// Full seed
// ---------------------------------------------------------------------------

async function seedAsync(client: MongoClient): Promise<void> {
    const db = client.db(MONGODB_DATABASE_NAME);
    const now = new Date().toISOString();

    await seedCatalogRarityPrices(db, now);

    // --- Build data fixtures ---
    const catalogItems = buildDefaultCatalog(now);
    const rotation = buildDefaultShopRotation(new Date());

    // --- Write to CATALOG_items (new normalized collection) ---
    const catalogCollection = db.collection<ICatalogItemSeed>(COLLECTION_NAMES.CATALOG_ITEMS);
    for (const item of catalogItems) {
        const { ...fields } = item;
        await catalogCollection.updateOne(
            { key: item.key },
            { $set: fields },
            { upsert: true }
        );
    }

    // --- Write to SHOP_rotations ---
    const rotationsCollection = db.collection<IShopRotationSeed>(COLLECTION_NAMES.SHOP_ROTATIONS);
    const { ...rotationFields } = rotation;
    await rotationsCollection.updateOne(
        { rotationId: rotation.rotationId, version: rotation.version },
        { $set: rotationFields },
        { upsert: true }
    );

    // --- Print summary ---
    const slotCounts = countBySlot(catalogItems);

    console.log('\nCatalog items by slot:');
    for (const [slot, count] of slotCounts.entries()) {
        console.log(`  ${padRight(slot + ':', 12)} ${String(count).padStart(2)}`);
    }
    console.log(`\nShop rotations: 1 (${rotation.rotationId}, ${rotation.items.length} items)`);

    // --- Run user prefs migration (PR4b — Phase 0.5b) ---
    const { migrateAllAsync } = await import('./migrateUserPrefsToInventory');
    const migrationStats = await migrateAllAsync(client);
    console.log('\nUser preferences migration:');
    console.log(`  Users processed:     ${migrationStats.usersProcessed}`);
    console.log(`  Grants inserted:     ${migrationStats.grantsInserted}`);
    console.log(`  Grants skipped:      ${migrationStats.grantsSkippedDuplicate} (already migrated)`);
    console.log(`  Equips set:          ${migrationStats.equipsSet}`);
    console.log(`  Fallbacks used:      ${migrationStats.fallbacksUsed}`);
}

// ---------------------------------------------------------------------------
// Verify (read-back only)
// ---------------------------------------------------------------------------

async function verifyAsync(client: MongoClient): Promise<boolean> {
    const db = client.db(MONGODB_DATABASE_NAME);
    const now = new Date();

    const catalogCollection = db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
    const rarityPricesCollection = db.collection(COLLECTION_NAMES.CATALOG_RARITY_PRICES);
    const rotationsCollection = db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);

    // Catalog counts per slot
    const slotAgg = await catalogCollection.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$slot', count: { $sum: 1 } } },
    ]).toArray();

    console.log('\nCatalog counts by slot (CATALOG_items):');
    for (const { _id: slot, count } of slotAgg) {
        console.log(`  ${padRight(slot + ':', 12)} ${count}`);
    }

    const rarityPriceCount = await rarityPricesCollection.countDocuments();
    console.log(`\nCatalog rarity price rows (CATALOG_rarityPrices): ${rarityPriceCount}`);

    // Rotation counts
    const totalRotations = await rotationsCollection.countDocuments();
    const activeRotations = await rotationsCollection.countDocuments({
        startsAt: { $lte: now.toISOString() },
        endsAt: { $gt: now.toISOString() },
    });
    console.log(`\nShop rotations: ${totalRotations} total, ${activeRotations} active`);

    const totalCatalogCount = slotAgg.reduce((sum, r) => sum + r.count, 0);
    const allOk = totalCatalogCount > 0 && rarityPriceCount > 0;
    if (!allOk) {
        if (totalCatalogCount === 0) {
            console.error('\nNo catalog items found — run `npm run seed:cosmetics` first.');
        }
        if (rarityPriceCount === 0) {
            console.error('\nNo catalog rarity price rows — run `npm run seed:cosmetics` first.');
        }
    } else {
        console.log('\nAll checks passed.');
    }
    return allOk;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main(): Promise<void> {
    const client = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();

    try {
        if (VERIFY_ONLY) {
            const ok = await verifyAsync(client);
            if (!ok) {
                process.exit(1);
            }
        } else {
            await seedAsync(client);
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
