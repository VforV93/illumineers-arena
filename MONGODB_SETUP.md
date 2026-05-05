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
MONGODB_URI=mongodb://illumineers-user:illumineers-password@localhost:27017/illumineers-global?replicaSet=rs0
ENVIRONMENT=development

# Email access control (optional; used to seed the MongoDB collection when empty)
EMAIL_WHITELIST="order66@dev.local, thisistheway@dev.local"

GAME_NODE_HOST="localhost"
GAME_NODE_NAME="test1"
GAME_NODE_SOCKET_IO_PORT="9500"
NEXTAUTH_SECRET=<your-nextauth-secret>
```

### 3. Start MongoDB

MongoDB runs as three coordinated services (all started together):

| Service | Role |
|---|---|
| `mongodb-keyfile-init` | One-shot: generates the keyfile required by auth + replica set mode, then exits |
| `illumineers-mongodb-local` | The MongoDB server (single-node replica set, required for multi-document transactions) |
| `mongodb-rs-init` | One-shot: waits for the server to be healthy, calls `rs.initiate()`, then exits |

```bash
docker compose up -d
```

Wait ~20 seconds, then verify the replica set is healthy:

```bash
docker exec -it illumineers-mongodb-local mongosh -u admin -p password --eval "rs.status()" --quiet
# Expected: "stateStr" : "PRIMARY"
```

To recreate from scratch (wipes all local data):

```bash
docker compose down -v && docker compose up -d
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

```bash
npm run populate:dev-users
```

---

## Dev Data Seed

### What the Script Does

`scripts/seedDevData.ts` populates the local database with a full set of realistic fake data useful for
development and UI testing. It runs five steps in order:

1. **Users** — upserts a fixed set of dev player accounts into `userProfiles`
2. **Decks** — upserts a set of decks covering multiple ink colour combinations into `decks`
3. **Game records** — generates a large batch of fake completed games (Bo1 and Bo3, various formats and matchmaking types) into `gameRecords`
4. **Deck stats** — computes and upserts per-deck win/loss/draw stats derived from the generated games into `deckStats`
5. **Daily game stats collection** — creates the `dailyGameStats` collection (if it does not exist) and ensures the required unique index on `date`

The seed is **deterministic** — running it multiple times produces the same data. All game records use `endedAt` timestamps spread across recent days, so the aggregation script can process them immediately.

### Usage

```bash
npm run populate:dev-data
```

Run this once after starting the MongoDB container for the first time, or whenever you want to reset to a clean known state.

### Recommended Full Local Setup Sequence

```bash
# 1. Start MongoDB
npm run mongo:start

# 2. Seed Lorcana sets (required for setId references)
npm run populate:lorcana-sets

# 3. Seed server settings
npm run populate:server-settings

# 4. Seed dev data (users, decks, game records, deck stats, dailyGameStats collection)
npm run populate:dev-data
```

---

## Daily Game Stats Aggregation

### What the Script Does

`scripts/aggregateDailyGameStats.ts` reads from `gameRecords`, runs a multi-facet MongoDB aggregation,
and writes one document per day into `dailyGameStats`. Each document contains:

- Total games, unique players, draws
- Breakdowns by matchmaking type, format, mode, end reason, set, and hour
- Average / min / max duration and turn count
- First-player win advantage (`firstPlayerWins` / `firstPlayerGames`)
- Lore analysis (avg winner lore, avg loser lore, avg difference, close games ≤ 5 lore diff)
- OTP / OTD win rates per context (`setId × matchmakingType × mode × format`) at game and match level
- OTP / OTD win rates per color pair (same dimensions + `ink_colors`) at game and match level
- Archetype matchup stats (`sideA` vs `sideB` ink color pairs) at game and match level

> **Prerequisite:** the `dailyGameStats` collection must have a unique index on `date`.  
> Running `npm run populate:dev-data` creates it automatically. For a fresh production database, run:
> ```javascript
> db.dailyGameStats.createIndex({ date: 1 }, { unique: true })
> ```

### Usage

**Yesterday (default — intended for the production nightly cron):**
```bash
npm run stats:aggregate
```

**A single specific day:**
```bash
npm run stats:aggregate -- --date 2026-04-06
```

**A date range (inclusive):**
```bash
npm run stats:aggregate -- --from 2026-04-05 --to 2026-04-06
```

> Note the `--` separator between the npm script name and the script's own flags.

### Typical Dev Workflow After Seeding

```bash
# Seed dev data first (generates game records spread across recent days)
npm run populate:dev-data

# Find the date range covered by the seeded records in Compass or mongosh:
# db.gameRecords.aggregate([{ $group: { _id: null, min: { $min: "$endedAt" }, max: { $max: "$endedAt" } } }])

# Aggregate the full range — adjust dates to match what the seed produced
npm run stats:aggregate -- --from 2026-04-01 --to 2026-04-06
```

### Output

A successful run prints one summary line per processed day:

```
Aggregating daily game stats for 2 day(s): 2026-04-05 → 2026-04-06
  2026-04-05: 64 games, 5 players, draws 4, FP win% 43.8, avg turns 11.53, avg duration 985s, avg lore diff 7.93, 9 context(s), 53 matchup(s)
  2026-04-06: 38 games, 5 players, draws 2, FP win% 50.0, avg turns 10.21, avg duration 901s, avg lore diff 6.45, 7 context(s), 31 matchup(s)

Done. Saved 2 day(s), skipped 0 empty day(s).
```

Days with zero games are skipped and not written to the collection.

---

## Weekly & Set Rollup Aggregation

Rolls up `dailyGameStats` into two additional collections:

- **`weeklyGameStats`** — one document per ISO calendar week (`weekId: "2026-W14"`, with `weekStart` / `weekEnd`)
- **`setGameStats`** — one document per Lorcana set, covering all time

Both carry the same context arrays as daily docs (`otpOtdByContext`, `otpOtdByColorPair`, `archetypeMatchups`). Averages are exact (weighted by game count). `uniquePlayers` is an upper bound.

### Usage

```bash
# Both weekly + set (default)
npm run stats:rollup

# Weekly only
npm run stats:rollup:weekly

# Set (all-time per set) only
npm run stats:rollup:sets

# Optional: restrict which daily docs are read
npm run stats:rollup -- --from 2026-03-01 --to 2026-04-06
```

### Recommended daily workflow

```bash
npm run stats:aggregate   # yesterday → dailyGameStats
npm run stats:rollup      # all daily docs → weeklyGameStats + setGameStats
```

### Compass inspection pipelines (read-only, no writes)

These pipelines **do not populate `weeklyGameStats` or `setGameStats`** — use `npm run stats:rollup` for that.

They exist purely for spot-checking the underlying `dailyGameStats` data in Compass without running any script. Run them on the `dailyGameStats` collection and save them in Compass (**Save** button) for one-click reuse.

| Pipeline | What it shows |
|---|---|
| **Weekly scalar summary** | One row per week — totalGames, averages, FP win%, lore stats |
| **Weekly OTP/OTD context** | One row per `(weekId × setId × matchmakingType × format × mode)` with OTP/OTD wins and `otpWinPct` |
| **All-time set context** | Same breakdown grouped by `setId` only — no week dimension, covers all time |

Pipelines 1 and 2 include `weekStart` / `weekEnd` date strings so you know which Monday–Sunday each `weekId` covers.
