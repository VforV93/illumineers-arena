import * as dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import process from 'process';
import type { IServerSettingsEntity } from '../server/services/MongoDBInterfaces';
import { defaultMaxOngoingGames } from '../server/env';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';
const SERVER_SETTINGS_ID = 'global';

if (!MONGODB_URI) {
    throw new Error(
        'MONGODB_URI environment variable is required and must include credentials and database name in the URI.'
    );
}

function nowIso(): string {
    return new Date().toISOString();
}

function getDatabaseNameFromUri(uriString: string): string {
    const uri = new URL(uriString);
    const dbNameFromUri = uri.pathname.replace(/^\/+/, '');
    if (!dbNameFromUri) {
        throw new Error(
            'MONGODB_URI must include a database name (e.g., "mongodb://user:pass@host:27017/your-db").'
        );
    }
    return dbNameFromUri;
}

async function upsertServerSettings() {
    const client = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();

    try {
        const dbName = getDatabaseNameFromUri(MONGODB_URI);
        const db = client.db(dbName);
        const collection = db.collection<IServerSettingsEntity>('serverSettings');

        const doc: IServerSettingsEntity = {
            _id: SERVER_SETTINGS_ID,
            maxOngoingGames: defaultMaxOngoingGames,
            maintenanceAt: null,
            gameFormatLastUpdatedAt: nowIso()
        };
        const { _id: _omit, ...setFields } = doc;

        await collection.updateOne(
            { _id: SERVER_SETTINGS_ID },
            { $set: setFields },
            { upsert: true }
        );

        console.log(`Upserted server settings with _id="${SERVER_SETTINGS_ID}" and gameFormatLastUpdatedAt=${doc.gameFormatLastUpdatedAt}`);
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

upsertServerSettings().catch((err) => {
    console.error(err);
    process.exit(1);
});
