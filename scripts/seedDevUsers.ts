// Import existing MongoDB service and types
import type { IUserProfileDataEntity } from '../server/services/MongoDBInterfaces';
import process from 'process';
import * as dotenv from 'dotenv';
import { MongoClient, type Db } from 'mongodb';

dotenv.config();

// Ensure MONGODB_URI is provided (and includes credentials and DB name in the URI)
const MONGODB_URI = process.env.MONGODB_URI || '';
if (!MONGODB_URI) {
    throw new Error(
        'MONGODB_URI environment variable is required and must include credentials and database name in the URI.'
    );
}

async function upsertUser(db: Db, user: IUserProfileDataEntity): Promise<void> {
    await db.collection('userProfiles').replaceOne({ id: user.id }, user, { upsert: true });
}

function nowIso() {
    return new Date().toISOString();
}

async function main() {
    const createdAt = nowIso();
    const lastLogin = createdAt;
    const client: MongoClient = new MongoClient(MONGODB_URI);
    console.log('Connecting to MongoDB...');
    await client.connect();

    // Derive DB name from URI path
    const uri = new URL(MONGODB_URI);
    const dbNameFromUri = uri.pathname.replace(/^\/+/, '');
    if (!dbNameFromUri) {
        throw new Error(
            'MONGODB_URI must include a database name (e.g., \'mongodb://user:pass@host:27017/your-db\').'
        );
    }
    const db = client.db(dbNameFromUri);

    const users: IUserProfileDataEntity[] = [
        {
            id: 'dev_exe66',
            username: 'Order66',
            email: 'order66@dev.local',
            createdAt,
            lastLogin,
            usernameLastUpdatedAt: createdAt,
            preferences: { cardback: '1', avatar: 'common/115_tfc/avatar' },
            showWelcomeMessage: true,
            needsUsernameChange: false,
            moderation: undefined,
        },
        {
            id: 'dev_th3w4y',
            username: 'ThisIsTheWay',
            email: 'thisistheway@dev.local',
            createdAt,
            lastLogin,
            usernameLastUpdatedAt: createdAt,
            preferences: { cardback: '1', avatar: 'common/190_tfc/avatar' },
            showWelcomeMessage: true,
            needsUsernameChange: false,
            moderation: undefined,
        },
    ];

    try {
        for (const u of users) {
            await upsertUser(db, u);
            console.log(`Upserted user: ${u.username} (${u.id}) <${u.email}>`);
        }

        console.log('Done. You can mint tokens using NEXTAUTH_SECRET with payloads like:');
        console.log(JSON.stringify({
            id: 'dev_exe66',
            provider: 'dev',
            providerId: 'exe66',
            name: 'Order66',
            email: 'order66@dev.local',
            picture: null,
        }, null, 2));
        console.log(JSON.stringify({
            id: 'dev_th3w4y',
            provider: 'dev',
            providerId: 'th3w4y',
            name: 'ThisIsTheWay',
            email: 'thisistheway@dev.local',
            picture: null,
        }, null, 2));
    } finally {
        await client.close();
        console.log('MongoDB connection closed');
    }
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
