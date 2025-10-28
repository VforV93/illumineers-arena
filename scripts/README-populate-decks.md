# Populate Default Decks Script

This script populates the MongoDB "decks" collection with two default decks.

## Prerequisites

1. MongoDB must be running and accessible
2. The database should be configured with the correct connection string
3. Node.js and npm dependencies should be installed

## Usage

```bash
npm run populate:decks
```


## Environment Variables

You need to configure the MongoDB connection by setting these environment variables:

```bash
export MONGODB_URI="mongodb://localhost:27017/illumineers-global"
export DB_NAME="illumineers-global"
export MONGODB_USERNAME="[YOUR_USERNAME]"
export MONGODB_PASSWORD="[YOUR_PASSWORD]"
export MONGODB_AUTH_DB="admin"
```


## What the Script Does

1. **Connects to MongoDB** using the configured connection string
2. **Clears existing default decks** (decks with `userId: 'default'`)
3. **Inserts two default decks**:
   - Vincent Desiderio (Steel/Amethyst deck)
   - Luckas Marcelin (Sapphire/Amethyst deck)
4. **Verifies the insertion** by querying the database
5. **Displays results** showing the inserted decks

## Deck Structure

Each deck is stored with the following structure:

```typescript
{
  _id: "unique-uuid",
  id: "mock-deck-alpha", // or "mock-deck-beta"
  userId: "default",
  deck: {
    name: "Vincent Desiderio", // or "Luckas Marcelin"
    favourite: true,
    deckLink: "https://example.com/deck/mock-deck-alpha",
    deckLinkID: "mock-deck-alpha",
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

## Troubleshooting

### Authentication Issues
**Error: "Command delete requires authentication"**
- Your MongoDB instance has authentication enabled
- Set the authentication environment variables:
  ```bash
  export MONGODB_USERNAME="your_username"
  export MONGODB_PASSWORD="your_password"
  export MONGODB_AUTH_DB="admin"
  ```
- Or use a connection string with credentials:
  ```bash
  export MONGODB_URI="mongodb://username:password@localhost:27017/illumineers-arena?authSource=admin"
  ```

### Connection Issues
- Ensure MongoDB is running: `docker-compose up -d mongodb-local`
- Check connection string in environment variables
- Verify database name is correct
- Test connection with MongoDB Compass or `mongosh`

### Permission Issues
- Ensure the MongoDB user has read/write permissions
- Check if the database exists
- Verify the user has access to the specific database

### Script Errors
- Check Node.js version compatibility
- Ensure all dependencies are installed: `npm install`
- Check TypeScript compilation if using ts-node
- Verify environment variables are set correctly

## Verification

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

## Notes

- The script is idempotent - running it multiple times will clear and re-insert the decks
- Default decks are identified by `userId: "default"`
- The script includes proper error handling and logging
- Both JavaScript and TypeScript versions are provided for flexibility
