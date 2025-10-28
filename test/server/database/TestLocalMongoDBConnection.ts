import { MongoClient } from 'mongodb';

/**
 * A simple script to test connection to MongoDB Local and perform basic operations
 */
async function testMongoDBLocal() {
    // Initialize the MongoDB client
    const client = new MongoClient('mongodb://illumineneers-user:illumineneers-password@localhost:27017/illumineneers-global');

    try {
        console.log('Testing connection to MongoDB Local...');

        // Connect to the database
        await client.connect();
        console.log('Connection successful!');

        // Get the database
        const db = client.db('illumineneers-global');

        // List collections
        const collections = await db.listCollections().toArray();
        console.log('Existing collections:', collections.map((c) => c.name));

        // Test basic operations on userProfiles collection
        const userProfiles = db.collection('userProfiles');

        // Insert a test user
        const testUser = {
            id: 'test-user-123',
            username: 'TestUser',
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            showWelcomeMessage: true,
            preferences: { cardback: 'default' }
        };

        const insertResult = await userProfiles.insertOne(testUser);
        console.log('Test user inserted with ID:', insertResult.insertedId);

        // Find the test user
        const foundUser = await userProfiles.findOne({ id: 'test-user-123' });
        console.log('Found user:', foundUser);

        // Update the test user
        const updateResult = await userProfiles.updateOne(
            { id: 'test-user-123' },
            { $set: { lastLogin: new Date().toISOString() } }
        );
        console.log('Update result:', updateResult.modifiedCount, 'documents modified');

        // Delete the test user
        const deleteResult = await userProfiles.deleteOne({ id: 'test-user-123' });
        console.log('Delete result:', deleteResult.deletedCount, 'documents deleted');

        console.log('MongoDB Local test completed successfully!');
    } catch (error) {
        console.error('Error testing MongoDB Local:', error);
    } finally {
        // Close the connection
        await client.close();
        console.log('Connection closed.');
    }
}

// Run the test
testMongoDBLocal().catch(console.error);
