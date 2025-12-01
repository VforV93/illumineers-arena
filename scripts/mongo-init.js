// MongoDB initialization script for local development
// This script runs when the MongoDB container starts for the first time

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

// Create indexes for better performance
db.userProfiles.createIndex({ id: 1 }, { unique: true });
db.userProfiles.createIndex({ username: 1 }, { unique: true });

db.decks.createIndex({ id: 1 }, { unique: true });
db.decks.createIndex({ userId: 1 });

db.variantCardPreferences.createIndex({ id: 1 }, { unique: true });
db.variantCardPreferences.createIndex({ userId: 1 }, { unique: true });

print('MongoDB initialization completed successfully!');
