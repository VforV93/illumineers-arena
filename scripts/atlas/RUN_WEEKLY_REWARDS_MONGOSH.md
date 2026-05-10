# Run weekly rewards script (`grantWeeklyRankedRewards.mongosh.js`)

Local test driver for the same logic as `grantWeeklyRankedRewards.function.js` (Atlas). Uses **mongosh** against database **`illumineers-global`**.

## 1. Edit the script header

Open `grantWeeklyRankedRewards.mongosh.js` and set **`REWARDS_TEST_CONFIG`**:

- **`dryRun: true`** — no writes (recommended first).
- **`dryRun: false`** — writes Tix ledger + inventory (same as production Atlas).
- **`weekId`** — `null` = previous completed ISO week (Mon–Sun UTC), or e.g. `"2026-W18"`.

## 2. Run from the repo (CLI)

Use the same URI pattern as `.env` / `MONGODB_SETUP.md` (database name in the path):

```bash
mongosh "mongodb://illumineers-user:illumineers-password@localhost:27017/illumineers-global?replicaSet=rs0" \
  --file /Users/filippo/Documents/projects/illumineers/illumineers-arena/scripts/atlas/grantWeeklyRankedRewards.mongosh.js
```

**Line continuation:** the `\` must be the **last character** on the line (no spaces after it). If in doubt, use one line:

```bash
mongosh "mongodb://illumineers-user:illumineers-password@localhost:27017/illumineers-global?replicaSet=rs0" --file /Users/filippo/Documents/projects/illumineers/illumineers-arena/scripts/atlas/grantWeeklyRankedRewards.mongosh.js
```

Adjust user/password/host/path if your setup differs.

## 3. Optional: week override without editing the file

In mongosh, before `load(...)`:

```javascript
globalThis.REWARDS_WEEK_ID = "2026-W18"
```

## 4. MongoDB Compass

1. Open **mongosh** for the cluster.  
2. Run: `use illumineers-global`  
3. Paste the whole script, or:  
   `load("/absolute/path/to/scripts/atlas/grantWeeklyRankedRewards.mongosh.js")`

## 5. Atlas production

Paste **`grantWeeklyRankedRewards.function.js`** into Atlas Functions (not the `.mongosh.js` file). Keep both in sync when changing reward logic.
