// MongoDB initialization script for local development
// This script runs when the MongoDB container starts for the first time

// Switch to the karabast-global database
db = db.getSiblingDB('illumineneers-global');

// Create a user for the application
db.createUser({
    user: 'illumineneers-user',
    pwd: 'illumineneers-password',
    roles: [
        {
            role: 'readWrite',
            db: 'illumineneers-global'
        }
    ]
});

// Create collections with initial structure
db.createCollection('userProfiles');
db.createCollection('oauthLinks');
db.createCollection('emailLinks');
db.createCollection('decks');

// Create indexes for better performance
db.userProfiles.createIndex({ id: 1 }, { unique: true });
db.userProfiles.createIndex({ username: 1 }, { unique: true });

db.oauthLinks.createIndex({ provider: 1, providerId: 1 }, { unique: true });
db.oauthLinks.createIndex({ userId: 1 });

db.emailLinks.createIndex({ email: 1 }, { unique: true });
db.emailLinks.createIndex({ userId: 1 });

db.decks.createIndex({ id: 1 }, { unique: true });
db.decks.createIndex({ userId: 1 });
db.decks.createIndex({ 'deck.deckLinkID': 1 });

print('MongoDB initialization completed successfully!');
