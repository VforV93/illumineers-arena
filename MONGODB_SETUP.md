# MongoDB Setup

This document explains how to set up and use MongoDB for Illumineers Arena.

## Environment Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Add these environment variables to your `.env` file:

```bash
# MongoDB Configuration
USE_LOCAL_MONGODB=true
MONGODB_URI=mongodb://illumineers-user:illumineers-password@localhost:27017/illumineers-global
ENVIRONMENT=development

# Email access control (optional; used to seed the MongoDB collection when empty)
EMAIL_WHITELIST="order66@dev.local, thisistheway@dev.local"

GAME_NODE_HOST="localhost"
GAME_NODE_NAME="test1"
GAME_NODE_SOCKET_IO_PORT="9500"
NEXTAUTH_SECRET=<your-nextauth-secret>
```

### 3. Start MongoDB Container
```bash
docker-compose up -d mongodb-local
```

### 4. Test Connection
```bash
npm run build-test
node build/test/server/database/TestLocalMongoDBConnection.js
```


## Database Structure

### Collections:
- `userProfiles` - User account information
- `decks` - User deck data
- `variantCardPreferences` - User holographic card preferences
- `emailWhitelist` - Allowed login email addresses (one document per email)

### Indexes:
- User profiles: `id` (unique), `username` (unique)
- Decks: `id` (unique), `userId`
- Variant preferences: `userId` (unique)
- Email whitelist: `email` (unique)

### Email Whitelist Storage
- The authentication whitelist now lives in the `emailWhitelist` collection.
- If the collection is empty on startup and `EMAIL_WHITELIST` is set, the values are seeded into MongoDB automatically.
- To add or remove entries manually (for example from a Mongo shell):
  ```javascript
  db.emailWhitelist.insertOne({ email: 'player@example.com', createdAt: new Date().toISOString() });
  db.emailWhitelist.deleteOne({ email: 'olduser@example.com' });
  ```
- When the collection is empty, whitelist enforcement is disabled (all emails allowed).

## Production Considerations

For production deployment:

1. Update `MONGODB_URI` to point to your production MongoDB instance
2. Set `USE_LOCAL_MONGODB=false` or remove the environment variable


## Populate Default Decks Script

### What the Script Does

1. **Connects to MongoDB** using the configured connection string
2. **Clears existing default decks** (decks with `userId: 'default'`)
3. **Inserts two default decks**:
   - Vincent Desiderio (Steel/Amethyst deck)
   - Luckas Marcelin (Sapphire/Amethyst deck)
4. **Verifies the insertion** by querying the database
5. **Displays results** showing the inserted decks

### Usage

```bash
npm run populate:decks
```

### Deck Structure

Each deck is stored with the following structure:

```typescript
{
  _id: "unique-uuid",
  id: "mock-deck-alpha", // or "mock-deck-beta"
  userId: "default",
  deck: {
    name: "Vincent Desiderio", // or "Luckas Marcelin"
    favourite: true,
    source: "Lorcana",
    deckJSON: [...], // Array of card objects
    ink_colors: ["steel", "amethyst"] // or ["sapphire", "amethyst"]
  },
  stats: {
    wins: 0,
    losses: 0,
    draws: 0,
    statsByMatchup: []
  },
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z"
}
```

### Verification

After running the script, you can verify the decks were inserted by:

1. **Using MongoDB Compass** or similar tool
2. **Running a query** in the MongoDB shell:
   ```javascript
   use illumineers-arena
   db.decks.find({ userId: "default" })
   ```
3. **Using the mongo helper script**:
   ```bash
   npm run mongo:stats
   ```

## Populate Default Dev Users

### What the Script Does
This script creates a set of default developer user accounts in the MongoDB database. \
These users are useful for local development, testing, and demo purposes. \
Running the script will insert predefined user profiles into the `userProfiles` collection.

### Usage

```
npm run populate:dev-users
```
