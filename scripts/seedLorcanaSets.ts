import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import type { ILorcanaSetEntity } from '../server/services/MongoDBInterfaces';
import { MONGODB_DATABASE_NAME } from '../server/services/MongoDBService';
import { LORCANA_SETS } from '../server/data/lorcanaSets';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

if (!MONGODB_URI) {
    throw new Error(
        'MONGODB_URI environment variable is required and must include credentials and database name in the URI.'
    );
}

async function seedLorcanaSets() {
    const client = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();

    try {
        const db = client.db(MONGODB_DATABASE_NAME);
        const collection = db.collection<ILorcanaSetEntity>('lorcanaSets');

        for (const set of LORCANA_SETS) {
            const { _id: _omit, ...setFields } = set;
            await collection.updateOne(
                { id: set.id },
                { $set: setFields },
                { upsert: true }
            );
            console.log(`Upserted set ${set.id}: ${set.setName} (${set.abbreviation})`);
        }

        console.log(`\nDone. Upserted ${LORCANA_SETS.length} Lorcana sets.`);
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

seedLorcanaSets().catch((err) => {
    console.error(err);
    process.exit(1);
});
