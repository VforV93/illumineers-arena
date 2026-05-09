/**
 * seedCosmetics.ts — PR2 (Phase 0.5a)
 *
 * Idempotent seed orchestrator for the cosmetics stack.
 * Covers CATALOG_items and SHOP_rotations in this PR.
 *
 * Usage:
 *   npm run seed:cosmetics            # full seed (default)
 *   npm run seed:cosmetics:verify     # read-back only, no writes; exits non-zero on parity failure
 *
 * NOTE: The dual-write branch to legacy `assetsCatalog` is intentional during
 * the transition window (PR2 → PR3). It is deleted in PR3 along with the
 * legacy collection rename.
 */

import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import { buildDefaultCatalog, toLegacyAssetEntries } from '../server/data/defaultCatalog';
import { buildDefaultShopRotation } from '../server/data/defaultShopRotation';
import type { ICatalogItemSeed } from '../server/data/defaultCatalog';
import type { IAssetCatalogEntity } from '../server/services/MongoDBInterfaces';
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

// ---------------------------------------------------------------------------
// Full seed
// ---------------------------------------------------------------------------

async function seedAsync(client: MongoClient): Promise<void> {
    const db = client.db(MONGODB_DATABASE_NAME);
    const now = new Date().toISOString();

    // --- Build data fixtures ---
    const catalogItems = buildDefaultCatalog(now);
    const legacyEntries = toLegacyAssetEntries(catalogItems);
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

    // --- Dual-write to legacy assetsCatalog (deleted in PR3) ---
    const legacyCollection = db.collection<IAssetCatalogEntity>(COLLECTION_NAMES.ASSETS_CATALOG);
    for (const entry of legacyEntries) {
        const { _id: _omit, ...fields } = entry;
        await legacyCollection.updateOne(
            { id: entry.id },
            { $set: fields },
            { upsert: true }
        );
    }

    // --- Write to SHOP_rotations ---
    const rotationsCollection = db.collection<IShopRotationSeed>(COLLECTION_NAMES.SHOP_ROTATIONS);
    const { ...rotationFields } = rotation;
    await rotationsCollection.updateOne(
        { rotationId: rotation.rotationId },
        { $set: rotationFields },
        { upsert: true }
    );

    // --- Print summary ---
    const slotCounts = countBySlot(catalogItems);
    const legacySlotCounts = new Map<string, number>();
    for (const entry of legacyEntries) {
        legacySlotCounts.set(entry.type, (legacySlotCounts.get(entry.type) ?? 0) + 1);
    }

    console.log('\nCatalog items by slot:');
    for (const [slot, count] of slotCounts.entries()) {
        // Map new slot → legacy type for mirror count
        let legacyType: string | undefined;
        if (slot === 'avatar') {
            legacyType = 'profile';
        } else if (slot === 'cardback') {
            legacyType = 'cardback';
        }
        const mirrored = legacyType != null ? (legacySlotCounts.get(legacyType) ?? 0) : 0;
        const mirrorStr = legacyType != null ? `  (legacy mirrored: ${mirrored})` : '  (legacy mirrored:  0)';
        console.log(`  ${padRight(slot + ':', 12)} ${String(count).padStart(2)}${mirrorStr}`);
    }
    console.log(`\nShop rotations: 1 (${rotation.rotationId}, ${rotation.items.length} items)`);
}

// ---------------------------------------------------------------------------
// Verify (read-back only)
// ---------------------------------------------------------------------------

async function verifyAsync(client: MongoClient): Promise<boolean> {
    const db = client.db(MONGODB_DATABASE_NAME);
    const now = new Date();

    const catalogCollection = db.collection(COLLECTION_NAMES.CATALOG_ITEMS);
    const legacyCollection = db.collection(COLLECTION_NAMES.ASSETS_CATALOG);
    const rotationsCollection = db.collection(COLLECTION_NAMES.SHOP_ROTATIONS);

    // Catalog counts per slot
    const slotAgg = await catalogCollection.aggregate<{ _id: string; count: number }>([
        { $group: { _id: '$slot', count: { $sum: 1 } } },
    ]).toArray();

    console.log('\nCatalog counts by slot (CATALOG_items):');
    for (const { _id: slot, count } of slotAgg) {
        console.log(`  ${padRight(slot + ':', 12)} ${count}`);
    }

    // Legacy mirror parity for avatar + cardback
    const newAvatarCount = slotAgg.find((r) => r._id === 'avatar')?.count ?? 0;
    const newCardbackCount = slotAgg.find((r) => r._id === 'cardback')?.count ?? 0;
    const legacyProfileCount = await legacyCollection.countDocuments({ type: 'profile' });
    const legacyCardbackCount = await legacyCollection.countDocuments({ type: 'cardback' });

    console.log('\nDual-write parity:');
    const avatarParity = newAvatarCount === legacyProfileCount;
    const cardbackParity = newCardbackCount === legacyCardbackCount;
    console.log(`  avatar/profile:    CATALOG_items=${newAvatarCount}  assetsCatalog=${legacyProfileCount}  ${avatarParity ? 'OK' : 'MISMATCH'}`);
    console.log(`  cardback/cardback: CATALOG_items=${newCardbackCount}  assetsCatalog=${legacyCardbackCount}  ${cardbackParity ? 'OK' : 'MISMATCH'}`);

    // Rotation counts
    const totalRotations = await rotationsCollection.countDocuments();
    const activeRotations = await rotationsCollection.countDocuments({
        startsAt: { $lte: now.toISOString() },
        endsAt: { $gt: now.toISOString() },
    });
    console.log(`\nShop rotations: ${totalRotations} total, ${activeRotations} active`);

    const allOk = avatarParity && cardbackParity;
    if (!allOk) {
        console.error('\nParity check FAILED — run `npm run seed:cosmetics` to fix.');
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

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
