/**
 * dropLegacyAssetsCatalog.ts — one-shot cleanup (PR9).
 *
 * Drops the dormant 'assetsCatalog' Mongo collection that was retired in
 * Phase 1 (PR3) when the catalog was renamed to CATALOG_items. The
 * collection has been unused by application code since PR3, but the
 * documents may persist in dev databases. Idempotent — exits 0 whether
 * or not the collection existed.
 *
 * Usage: `npm run cleanup:legacy-catalog`
 */

import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import { MONGODB_DATABASE_NAME } from '../server/services/MongoDBService';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is required.');
}

async function main(): Promise<void> {
    const client = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();
    try {
        const db = client.db(MONGODB_DATABASE_NAME);
        const collections = await db.listCollections({ name: 'assetsCatalog' }).toArray(); // eslint-disable-line @stylistic/quotes
        if (collections.length === 0) {
            console.log('Collection \'assetsCatalog\' does not exist. Nothing to drop.');
            return;
        }
        const beforeCount = await db.collection('assetsCatalog').countDocuments();
        await db.collection('assetsCatalog').drop();
        console.log(`Dropped 'assetsCatalog' collection (had ${beforeCount} documents).`);
    } finally {
        await client.close();
        console.log('MongoDB connection closed.');
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
