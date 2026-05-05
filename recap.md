# Ranking System & Matchmaking — Changes Recap (Last 31 Commits)

## Commit Timeline

| Hash | Title |
|------|-------|
| `e4d131aa` | **[1st] First Ranking Commit** — Glicko2 integration, ranking system foundation |
| `ce65c261` | **[Fix]** Second game rank increase; MongoDB player ranking retrieval refactor |
| `cd5df53f` | **[Fix]** MmrRangeRule fix; `enterQueue` made async for MMR retrieval |
| `c93d3b4d` | **[Fix]** Ranked matches with no timer; Lobby condition includes `Ranked` type |
| `f1481584` | **[Enhancement]** Master Illumineer rank support; MongoDB indexing for leaderboard |
| `85080ad1` | **[Enhancement]** Seed additional player data; 5 new users + more game records |
| `4b082495` | **chore** — Dependency security upgrades (axios, lodash, path-to-regexp, follow-redirects) |
| `cff02c9a` | Update `TIER_PROGRESSION` constants |
| `c547ba3f` | **[Enhancement]** Ranking config system (DB-backed, versioned) + initial seed |
| `4039699a` | **[Enhancement]** Ranking config gets validity dates (`validFrom`/`validTo`) and `setId` |
| `74c82853` | **[Enhancement]** Ranked format eligibility checks in `/enter-queue`; `rankingConfig` wired into GameServer startup |
| `aaf0f1ab` | **[Fix]** Requeue when player declines |
| `46d0c3b6` | Seed ranking config properly |
| `2df08d74` | **Refactor** `RankSnapshot` — clean up snapshot shape |
| `197e801f` | **[Enhancement]** Extend player ranking data in Lobby and MongoDB interfaces |
| `fa8f4c0b` | **[Enhancement]** Update player ranking data and improve MongoDB interactions |
| `ecf9af71` | **[Update]** Modify ranking config validity dates and activation status |
| `05e60b12` | **[Phase 1 Refactor]** Ranking data handling; improved MongoDB error logging |
| `7ec94286` | **[Refactor Phase 2]** Lobby and MongoDBService for improved player data handling |
| `45f69787` | Minor fix seedData |
| `b30a2def` | **[Enhancement]** Augment Master Illumineer ranking data in Lobby and MongoDBService |
| `2809068f` | **[Refactor]** Streamline Master Illumineer rank handling in Lobby and RankingService |
| `eee236e3` | **[Enhancement]** Introduce weekly and season-end rewards system (Tix wallet, ledger, scripts) |
| `6e8a6ea9` | **[Enhancement]** MI weekly rewards — top-% bucket calculation and config |
| `6e929419` | **[Enhancement]** Mode multipliers for weekly ranked rewards (Bo3 gets 1.1×) |
| `948496ff` | **[Enhancement]** Ranking config reload logic hardened; MongoDB schemas updated for reward configs |
| `bc5fc8c7` | **[Enhancement]** `getLobbyState` now includes `rankingUpdate` per player; `rankingUpdatePlayerIds` stored |
| `d1baea50` | **[Enhancement]** Ranking snapshot patching for Bo3 concessions/timeouts between games |
| `2759206b` | Minor settings change |
| `abbf565b` | **[Enhancement]** Default `weeklyRewardConfig` and `seasonConfig` baked into `rankingConfig.ts` |
| `fb1bbab9` | **[Enhancement]** Peak MMR and points tracking added to `IRankingEntry` |

---

## New Files Introduced

| File | Purpose |
|------|---------|
| `server/ranking/RankingTypes.ts` | Interfaces, constants, and pure utility functions (tier thresholds, streak bonuses, floor logic) |
| `server/ranking/RankingService.ts` | Glicko-2 computation + full ranked update flow (MMR + points + tier + streaks + peak tracking) |
| `server/ranking/rankingConfig.ts` | In-memory ranking config cache, loaded from and hot-reloadable from MongoDB; holds default `weeklyRewardConfig` and `seasonConfig` |
| `server/ranking/rankingEnums.ts` | `RankTier` enum and `ITierDefinition`/`IStreakBonus` interfaces (extracted to break circular imports) |
| `server/ranking/RewardService.ts` | Pure reward calculation: `computeWeeklyTix`, `computeMiWeeklyTix`, `computeMultiplier`, `lookupModeMultiplier`, `computeSeasonEndTix`, `applySoftReset` |
| `server/wallet/WalletService.ts` | Async helpers: `creditTixAsync`, `getWalletAsync`, `getTixLedgerAsync` |
| `server/wallet/WalletTypes.ts` | `TixRewardReason` enum, `ITixLedgerEntry`, `IUserWalletEntity` interfaces |
| `scripts/grantWeeklyRankedRewards.ts` | Batch script: grants weekly Tix to ranked players; idempotent via `dedupKey` |
| `scripts/runSeasonEnd.ts` | Batch script: season-end Tix grants + player snapshot + soft reset + config deactivation |
| `test/server/RankingService.spec.ts` | Unit tests for `computeMmrUpdate` and `computePointsUpdate` |
| `test/server/RewardService.spec.ts` | Unit tests for all `RewardService` functions including MI buckets, mode multipliers, soft reset |

---

## How the Ranking System Works

### 1. Two Parallel Tracks: MMR and Rank Points

Every player has **two independent rating values** stored per queue key (e.g. `Ranked:core:bestOfOne`):

- **Glicko-2 MMR** (`rating`, `rd`, `vol`) — used exclusively for **matchmaking**. Updated after every game regardless of matchmaking type (Quick or Ranked).
- **Rank Points** — used exclusively for **visible tier display**. Updated only for `Ranked` games.

The separation means Quick Play still improves/refines your hidden MMR but does not affect your rank badge.

### 2. The Five Rank Tiers

```
Ink Initiate      (0 pts)     sub-tiers 1–4   [30 / 60 / 110 thresholds]
Glimmer Caller    (160 pts)   sub-tiers 1–4   [210 / 260 / 320 thresholds]
Lore Seeker       (385 pts)   sub-tiers 1–4   [455 / 530 / 650 thresholds]
Illuminary Adept  (770 pts)   sub-tiers 1–4   [920 / 1070 / 1300 thresholds]
Master Illumineer (1550 pts)  no sub-tiers    — permanent lock, MMR leaderboard only
```

Each tier defines:
- `winPoints` — points gained on a win
- `lossPoints` — points lost on a loss (0 or negative)
- `canDeRank` — whether you can fall to the previous sub-tier on loss
- `hasStreakBonus` — whether win streaks give bonus points (disabled at Illuminary Adept+)

### 3. Rank Points Update Logic (`computePointsUpdate`)

**On a win:**
```
newStreak = currentStreak + 1
pointsGain = tierDef.winPoints
if (tierDef.hasStreakBonus) pointsGain += streakBonus(newStreak)
newPoints = currentPoints + pointsGain
```

**On a loss:**
```
newPoints = max(currentPoints + tierDef.lossPoints, floorPoints)
newStreak = 0
```

**Floor protection:** Players can never drop below the highest `canDeRank: false` tier threshold they have already passed. For example, a Glimmer Caller 1 player (160 pts) cannot be deranked below 160 regardless of losses.

**Master Illumineer lock:** Once `points >= 1550`, the `isMasterIllumineer` flag is set permanently (`true` — never reverts). Points are frozen; only MMR changes from that point forward.

### 4. Streak Bonuses

Active only for tiers with `hasStreakBonus: true` (Ink Initiate, Glimmer Caller, Lore Seeker):

| Consecutive Wins | Bonus Points |
|-----------------|-------------|
| 2 | +3 |
| 3 | +6 |
| 4 | +9 |
| 5+ | +12 |

### 5. Glicko-2 MMR Update (`computeMmrUpdate`)

Uses the `glicko2` npm package (v1.2.1, added in `4b082495`).

```
Settings: tau = 0.5, default rating = 1000, default RD = 350, default vol = 0.06
Outcome: 1 = p1 wins, 0 = p1 loses, 0.5 = draw
```

Both players' ratings, RD (rating deviation), and volatility are updated after each game. A lower RD means the system is more confident in a player's rating.

### 6. Ranking Key Schema

Every rating is stored under a composite key:

```
{matchmakingType}:{LorcanaFormat}:{GamesToWinMode}
e.g. "Ranked:core:bestOfOne"
     "Quick:core:bestOfThree"
```

This means a player has separate MMR tracks for every combination of queue type, format, and Bo1/Bo3 mode.

### 7. Master Illumineer Leaderboard

Once a player reaches Master Illumineer, their visible rank is their **position on a pure MMR leaderboard** among all MI players for that ranking key. This is computed on demand via `getMasterIllumineerRankAsync`:

- Counts all MI players with `isMasterIllumineer: true` for the key → `total`
- Counts how many MI players have a strictly higher MMR → `rank = playersAbove + 1`
- MongoDB index on `rankings.{key}.mmr.rating` (partial index, MI players only) makes this efficient

Before/after rank positions are embedded in both the game record (`IPlayerRankSnapshot`) and the real-time socket event `rankingUpdate` sent at end-of-game.

### 8. Ranking Config (DB-backed, hot-reloadable)

The tier progression and streak bonuses are **not hardcoded at runtime**. They are loaded from the `RANK_rankingConfig` MongoDB collection on server startup and cached in memory.

```
Collection: RANK_rankingConfig
Key fields:
  version: number        — incremented per config change
  isActive: boolean      — only the active config is used
  validFrom / validTo    — date window for this ranked season
  setId                  — associated Lorcana set (e.g. "set12")
  RANK_tierProgression   — array of ITierDefinition
  RANK_streakBonuses     — array of IStreakBonus
```

**Startup flow:**
1. `loadRankingConfigFromDb` is called during `GameServer.create()`
2. If an `isActive: true` config exists → load it
3. If only `isActive: false` config exists → load it as-is (ranked will be disabled)
4. If no config exists → seed defaults (version 1, `isActive: false`) and load

**Hot reload:** A moderator can `POST /admin/ranking-config/reload` to re-read the DB config into memory without restarting the server.

**Ranked activation gate:** Entering the ranked queue requires `getRankingConfig().isActive === true`. If false, the server returns HTTP 403 "Ranked play is currently disabled."

### 9. Where Rankings are Persisted

**Collection:** `RANK_playerRankings`

```typescript
interface IPlayerRankingEntity {
    userId: string;
    rankings: Record<string, IRankingEntry>; // keyed by ranking key string
    updatedAt: string; // ISO timestamp
}

interface IRankingEntry {
    mmr: IGlicko2Rating;          // always present
    points?: number;              // Ranked only
    tier?: RankTier;              // Ranked only
    subTier?: number | null;      // Ranked only (null for Master Illumineer)
    winStreak?: number;           // Ranked only
    isMasterIllumineer?: boolean; // Ranked only — one-way lock
    // Peak stats (updated in updateRatingsAsync, cleared on season soft-reset)
    peakMmrRating?: number;       // highest MMR rating ever achieved
    peakPoints?: number;          // highest rank points ever achieved
    peakTier?: RankTier;          // tier at time of peak points
    peakSubTier?: number | null;  // sub-tier at time of peak points
}
```

**Ranking snapshots in game records:** After every terminal game (`IGameRecordEntity`), the before/after state for both players is attached:

```typescript
player1RankSnapshot?: IPlayerRankSnapshot  // mmrBefore, mmrAfter, pointsBefore, pointsAfter,
                                           // tierBefore, tierAfter, streakBefore, streakAfter,
                                           // isMasterIllumineer, masterRankBefore, masterRankAfter
rankingConfigId?: string                   // e.g. "set12:v1"
```

**Bo3 concession/timeout patch:** When a Bo3 set ends between games (concede or timeout), the ranking update is computed for the set winner and the snapshots are patched onto the **last persisted game record** of that match via `patchGameRankingSnapshotsAsync` in MongoDBService. This is handled by `patchLastGameRankingSnapshotsAsync` in Lobby.

**Lobby state `rankingUpdate`:** `getLobbyState` now returns a per-player `rankingUpdate` field (the `IPlayerRankingSnapshot` for that specific player) as long as a ranking result is available. The required player IDs are stored in `rankingUpdatePlayerIds` so the correct player slice can be looked up without re-running the update.

---

## How Matchmaking Changed

### Before

- `MatchmakingType` only had `Custom`, `Private`, `Quick`, `Bot`
- `enterQueue` was synchronous; no MMR was passed to the queue
- Queue format key was `{LorcanaFormat}:{GamesToWinMode}` (2-part)
- No MMR-based pairing rules

### After

#### New `Ranked` MatchmakingType

`MatchmakingType.Ranked` was added to `LorcanaGameFormat.ts`. The client can now pass `matchmakingType: "Ranked"` in the `/enter-queue` request body.

#### 3-Part Queue Keys

Queue keys are now `{matchmakingType}:{LorcanaFormat}:{gamesToWinMode}` (3 parts), e.g.:
- `Quick:core:bestOfOne`
- `Ranked:core:bestOfOne`

`QueueHandler` creates queues for both `Quick` and `Ranked` across all format × mode combinations at init.

#### Async `enterQueue` with MMR Lookup

`enterQueue` is now `async`. When a player joins the queue, their current Glicko-2 MMR is fetched from MongoDB for the relevant ranking key. This MMR is stored on the `QueuedPlayer` object and used by the matchmaking rules.

```typescript
mmr = rankingEntity?.rankings?.[rankingKey]?.mmr?.rating ?? DEFAULT_RATING.rating (1000)
```

#### MMR-Range Matchmaking Rule

Both Quick and Ranked queues use the `MmrRangeRule`:

| Wait time | MMR cap |
|-----------|---------|
| 0–10 s | ±150 |
| 10–20 s | ±250 |
| >20 s | no cap (anyone) |

The rule uses the **longer** of the two players' wait times to decide which range applies.

#### Rematch Cooldown

A `RematchCooldownRule` (15-second cooldown) prevents rematches immediately after a game ends. Applied to both Quick and Ranked queues.

#### Format Eligibility Gate

Only `LorcanaGameFormat.Core` and `LorcanaGameFormat.Infinity` are eligible for Ranked play (`RANKED_ELIGIBLE_FORMATS` in `server/Settings.ts`). Attempting to queue for Ranked with any other format returns HTTP 400.

#### Timer Fix for Ranked Lobbies

Quick-match countdown and matchmaking timer logic in `Lobby.ts` was extended to treat `MatchmakingType.Ranked` the same as `MatchmakingType.Quick`. Previously, Ranked lobbies would be created without a countdown timer.

#### Requeue Fix

When a player declines (or their opponent declines) a found match, both players are correctly requeued. A prior bug was preventing the declining player from being put back in the queue.

---

## New API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/get-ranking` | user | Returns the player's ranking data for all queue keys (MMR stripped, only tier/points/streak visible). For Master Illumineer entries, also returns leaderboard `rank` and `total`. Also returns `tierConfig` (the active ranking config). |
| `GET` | `/get-wallet` | user | Returns the player's `tixBalance` and last 20 `recentTransactions` from the ledger. |
| `POST` | `/admin/ranking-config/reload` | moderator | Hot-reloads the ranking config from MongoDB into memory without restarting. |

The existing `POST /get-user` endpoint was also enhanced to return a `ranking` summary (tier, subTier, points, isMasterIllumineer, masterRank, masterTotal) for all ranking keys for that user.

---

## New MongoDB Collections

| Collection | Purpose |
|------------|---------|
| `RANK_playerRankings` | One doc per player; `rankings` map keyed by ranking key string |
| `RANK_rankingConfig` | Versioned config docs; only one `isActive: true` at a time |
| `RANK_seasonHistory` | End-of-season snapshots of each player's final rankings |
| `TIX_wallets` | One doc per player; `tixBalance` current balance |
| `TIX_ledger` | Append-only transaction log; unique index on `dedupKey` enforces idempotency |

## New MongoDB Indexes

On the `RANK_playerRankings` collection, **one index per ranking key** is created at startup for fast Master Illumineer leaderboard queries:

```js
{ "rankings.{key}.mmr.rating": -1 }  // partial: only docs where isMasterIllumineer = true
```

Also a unique index on `userId: 1`.

On `TIX_ledger`: unique index on `dedupKey` to prevent double-grants.
On `RANK_seasonHistory`: compound index on `{ userId, seasonId }`.

---

## Tix Wallet & Reward System

### Architecture

Two new server modules:
- `server/wallet/WalletService.ts` — async functions for crediting and reading balances
- `server/wallet/WalletTypes.ts` — `TixRewardReason` enum + ledger/wallet interfaces
- `server/ranking/RewardService.ts` — pure, testable reward calculation logic

All Tix grants go through `creditTixAsync`, which:
1. Reads the current wallet balance
2. Inserts a ledger entry with a `dedupKey` (MongoDB unique index = idempotency guard)
3. Increments the wallet balance atomically
4. Returns `null` if the `dedupKey` already exists (grant already made)

### Weekly Ranked Rewards (`scripts/grantWeeklyRankedRewards.ts`)

Run every week (npm script: `rewards:weekly` / `rewards:weekly:dry`).

**Logic per player per ranking key:**

1. Determine the player's current `tier` and `subTier`
2. Count ranked games played in the target week window
3. Look up the base Tix from `tixByTierAndSubTier` table
4. Apply the games-played multiplier from `gamesThresholds` (0 below 50 games → no reward)
5. For Master Illumineer players with `miTopRewards` configured: use top-% buckets instead of base MI tix
6. Apply optional `modeMultiplier` (e.g. Bo3 = 1.1×)
7. Insert ledger entry with `dedupKey = "weeklyRankReward:{weekId}:{userId}:{rankingKey}"`

**Tix by tier/sub-tier (default config):**

| Tier | Sub-1 | Sub-2 | Sub-3 | Sub-4 |
|------|-------|-------|-------|-------|
| Ink Initiate | 3 | 5 | 7 | 9 |
| Glimmer Caller | 10 | 13 | 16 | 20 |
| Lore Seeker | 20 | 25 | 30 | 37 |
| Illuminary Adept | 35 | 42 | 50 | 60 |
| Master Illumineer | 80 (base) | — | — | — |

**Games-played multiplier (default config):** 0 games → 0 (no reward). 50 games = 1.0×, scaling up by 0.02× per 10 extra games, cap 1.2× at 150+ games.

**MI top-% buckets (default config):**

| Top % of MI players | Tix (before multiplier) |
|---------------------|------------------------|
| Top 5% | 800 |
| Top 10% | 600 |
| Top 25% | 450 |
| Top 50% | 350 |
| Below 50% | Base MI tix (80) |

**Mode multipliers (default config):** `bestOfThree` → 1.1×. `bestOfOne` → 1.0× (no multiplier).

### Season-End Rewards & Soft Reset (`scripts/runSeasonEnd.ts`)

Run once per season (npm script: `rewards:season-end` / `rewards:season-end:dry`).

**Steps performed in order:**

1. Load the active `RANK_rankingConfig` to derive `seasonId`
2. **Idempotency guard:** abort if `RANK_seasonHistory` already has docs for this `seasonId`
3. For each player: grant season-end Tix based on their highest tier across all ranking keys
4. Snapshot final rankings into `RANK_seasonHistory`
5. Apply **soft reset** to all `IRankingEntry` objects and write back to `RANK_playerRankings`
6. Deactivate the current ranking config (`isActive = false`)

**Soft reset rules (`applySoftReset`):**
- Drop one full tier (e.g. Master Illumineer → Illuminary Adept, Glimmer Caller → Ink Initiate)
- Points = minimum threshold of the previous tier (e.g. Illuminary Adept → 770)
- Sub-tier = 1, win streak = 0, `isMasterIllumineer = false`
- MMR is **untouched** (carry-over between seasons)
- Peak stats (`peakPoints`, `peakTier`, `peakSubTier`, `peakMmrRating`) are cleared — the season history snapshot preserves the pre-reset values

**Season-end Tix by tier (default config):**

| Tier | Tix |
|------|-----|
| Ink Initiate | 25 |
| Glimmer Caller | 50 |
| Lore Seeker | 100 |
| Illuminary Adept | 175 |
| Master Illumineer | 250 |

### Peak Stats Tracking

Added to `IRankingEntry` in commit `fb1bbab9`:
- `peakMmrRating` — updated in `updateRatingsAsync` whenever the new MMR exceeds the stored peak
- `peakPoints` — updated whenever `entry.points` exceeds the stored peak (Ranked only)
- `peakTier` / `peakSubTier` — the tier/sub-tier at the time points reached their peak

All four fields are cleared to `undefined` by `applySoftReset` at season end (values already preserved in the `RANK_seasonHistory` snapshot).

---

## Seed Data Updates

- Added 5 new seed users: **Simba, Elsa, Stitch, Mulan, Moana** (each with 2 decks)
- Game record generation bumped from ~2,000 to ~3,000 records
- Ranked game records now include `rankingConfigId` and `player1/2RankSnapshot` for games with `MatchmakingType.Ranked`
- `seedRankingConfig` step now includes `weeklyRewardConfig` and `seasonConfig` in the seeded document
- `seedPlayerRankings` step seeds 10 players into `RANK_playerRankings` with realistic tier spread (5 Master Illumineer, spread across lower tiers)
- New npm scripts: `rewards:weekly`, `rewards:weekly:dry`, `rewards:season-end`, `rewards:season-end:dry`
