import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import type { IAssetCatalogEntity } from '../server/services/MongoDBInterfaces';
import { MONGODB_DATABASE_NAME, COLLECTION_NAMES } from '../server/services/MongoDBService';
import { buildDefaultAssetsCatalog } from '../server/data/defaultAssetsCatalog';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
    throw new Error(
        'MONGODB_URI environment variable is required and must include credentials and database name in the URI.'
    );
}

async function seedAssetsCatalog() {
    const client = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();

    try {
        const db = client.db(MONGODB_DATABASE_NAME);
        const collection = db.collection<IAssetCatalogEntity>(COLLECTION_NAMES.ASSETS_CATALOG);

        const assets = buildDefaultAssetsCatalog();
        for (const asset of assets) {
            const { _id: _omit, ...fields } = asset;
            await collection.updateOne(
                { id: asset.id },
                { $set: fields },
                { upsert: true }
            );
            console.log(`Upserted ${asset.type} ${asset.id}`);
        }

        console.log(`\nDone. Upserted ${assets.length} assets.`);
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

seedAssetsCatalog().catch((err) => {
    console.error(err);
    process.exit(1);
});
