// MongoDB initialization script for local development
// This script runs when the MongoDB container starts for the first time.
// NOTE: rs.initiate() is NOT called here — it runs in the mongodb-rs-init
// service (docker-compose.yml) after this container is healthy, because
// the Docker entrypoint bootstraps auth against a temporary standalone mongod
// and rs.initiate() has no effect there.

// Switch to the karabast-global database
db = db.getSiblingDB('illumineers-global');

// Create a user for the application
db.createUser({
    user: 'illumineers-user',
    pwd: 'illumineers-password',
    roles: [
        {
            role: 'readWrite',
            db: 'illumineers-global'
        }
    ]
});

// Create collections with initial structure
db.createCollection('userProfiles');
db.createCollection('decks');
db.createCollection('variantCardPreferences');
db.createCollection('emailWhitelist');

// Create indexes for better performance
db.userProfiles.createIndex({ id: 1 }, { unique: true });
db.userProfiles.createIndex({ username: 1 }, { unique: true });

db.decks.createIndex({ id: 1 }, { unique: true });
db.decks.createIndex({ userId: 1 });

db.variantCardPreferences.createIndex({ userId: 1 }, { unique: true });

// Email whitelist index and seed dev emails
db.emailWhitelist.createIndex({ email: 1 }, { unique: true });
db.emailWhitelist.updateOne(
    { email: 'order66@dev.local' },
    {
        $setOnInsert: {
            email: 'order66@dev.local',
            createdAt: new Date().toISOString(),
        },
    },
    { upsert: true }
);
db.emailWhitelist.updateOne(
    { email: 'thisistheway@dev.local' },
    {
        $setOnInsert: {
            email: 'thisistheway@dev.local',
            createdAt: new Date().toISOString(),
        },
    },
    { upsert: true }
);

print('MongoDB initialization completed successfully!');
