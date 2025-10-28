#!/usr/bin/env node

/**
 * MongoDB Migration Helper Script
 * This script helps with the migration from DynamoDB to MongoDB
 */

import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://illumineneers-user:illumineneers-password@localhost:27017/illumineneers-global';

async function testConnection() {
    console.log('🔍 Testing MongoDB connection...');

    try {
        const client = new MongoClient(MONGODB_URI);
        await client.connect();

        const db = client.db('illumineneers-global');
        const collections = await db.listCollections().toArray();

        console.log('✅ MongoDB connection successful!');
        console.log('📊 Collections found:', collections.map(c => c.name));

        await client.close();
        return true;
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        return false;
    }
}

async function clearTestData() {
    console.log('🧹 Clearing test data...');

    try {
        const client = new MongoClient(MONGODB_URI);
        await client.connect();

        const db = client.db('illumineneers-global');
        const collections = ['userProfiles', 'oauthLinks', 'emailLinks', 'decks'];

        for (const collectionName of collections) {
            const collection = db.collection(collectionName);
            const result = await collection.deleteMany({});
            console.log(`🗑️  Cleared ${result.deletedCount} documents from ${collectionName}`);
        }

        await client.close();
        console.log('✅ Test data cleared successfully!');
    } catch (error) {
        console.error('❌ Failed to clear test data:', error.message);
    }
}

async function showStats() {
    console.log('📈 Database statistics:');

    try {
        const client = new MongoClient(MONGODB_URI);
        await client.connect();

        const db = client.db('illumineneers-global');
        const collections = ['userProfiles', 'oauthLinks', 'emailLinks', 'decks'];

        for (const collectionName of collections) {
            const collection = db.collection(collectionName);
            const count = await collection.countDocuments();
            console.log(`📊 ${collectionName}: ${count} documents`);
        }

        await client.close();
    } catch (error) {
        console.error('❌ Failed to get statistics:', error.message);
    }
}

async function main() {
    const command = process.argv[2];

    switch (command) {
        case 'test':
            await testConnection();
            break;
        case 'clear':
            await clearTestData();
            break;
        case 'stats':
            await showStats();
            break;
        default:
            console.log('MongoDB Migration Helper');
            console.log('');
            console.log('Usage: node scripts/mongo-helper.js <command>');
            console.log('');
            console.log('Commands:');
            console.log('  test   - Test MongoDB connection');
            console.log('  clear  - Clear all test data');
            console.log('  stats  - Show database statistics');
            console.log('');
            console.log('Environment variables:');
            console.log('  MONGODB_URI - MongoDB connection string');
            console.log('    Default: mongodb://illumineneers-user:illumineneers-password@localhost:27017/illumineneers-global');
    }
}

main().catch(console.error);
