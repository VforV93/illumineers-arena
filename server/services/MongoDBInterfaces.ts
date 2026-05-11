import type { ObjectId } from 'mongodb';
import type { Rarity, VariantCardEffect } from '../game/core/Constants';
import type { Role, RoleSource } from '../utils/RoleUtils';
import type { GamesToWinMode, IGameWinHistory, LorcanaGameFormat, Bo3SetEndedReason, MatchmakingType } from '../LorcanaGameFormat';
import type { ISerializedMessage } from '../game/Interfaces';
import type { IGlicko2Rating, IRankingEntry, RankTier, ITierDefinition, IStreakBonus } from '../ranking/RankingTypes';

export enum ModerationType {
    Mute = 'Mute',
    Ban = 'Ban',
}

export interface IModerationAction {
    daysRemaining: number;
    endDate?: string;
    hasSeen?: boolean;
    moderationType?: ModerationType;
}

export interface IKofiData {
    kofiEmail: string;
    tierName?: string;
    isActive: boolean;
    lastPaymentAt?: string;
    expiresAt?: string;
    kofiTransactionId?: string;
}

export interface IUserDataEntity {
    _id?: string; // MongoDB ObjectId
    id: string; // Keep for compatibility
    username: string;
    preferences?: UserPreferences;
    swuStatsRefreshToken?: string;
    showWelcomeMessage: boolean;
    needsUsernameChange?: boolean;
    moderation?: IModerationAction;
    role?: Role;
    roleSource?: RoleSource;
    roleProtected?: boolean;
    roleUpdatedAt?: string;
    provider?: string;
    createdAt: string;
}


export interface UserPreferences {
    cardback: string;
    avatar: string;
    sound?: {
        muteAllSound?: boolean;
        muteCardAndButtonClickSound?: boolean;
        muteYourTurn?: boolean;
        muteChatSound?: boolean;
        muteOpponentFoundSound?: boolean;
    };
}

// Define user interface
export interface IUserProfileDataEntity extends IUserDataEntity {
    id: string;
    username: string;
    email?: string;
    lastLogin: string;
    createdAt: string;
    usernameLastUpdatedAt?: string;
    preferences?: UserPreferences;
    role?: Role;
    kofiData?: IKofiData;
}

export type AssetType = 'profile' | 'cardback';

/**
 * Catalog entry for a profile-personalization asset (avatar or cardback).
 * Drives both server-side gating and the client picker UI.
 */
export interface IAssetCatalogEntity {
    _id?: string;

    /** Stable id stored on user preferences (e.g. "common/profile-1", "1"). */
    id: string;
    type: AssetType;

    /** Display order within the type. */
    order: number;

    /** Path/key consumed by the client storage helpers (mirrors the legacy preference value). */
    storageKey: string;

    /** Optional human-readable label (e.g. cardback source). */
    label?: string;

    /**
     * Roles that may equip this asset for free.
     * Empty when the asset is redeemable-only.
     */
    allowedRoles: Role[];

    /** When true the asset is reserved for the future redeem flow and cannot be equipped yet. */
    redeemable: boolean;

    /** Reserved for the future redeem feature; ignored by the current code paths. */
    priceTix?: number;

    /** Soft-disable flag — disabled assets are hidden from pickers and rejected on change. */
    enabled: boolean;
    createdAt: string;
}

export interface ILocalStorageDeckData {
    name: string;
    favourite: boolean;
    isBuiltInDeck: boolean;
    deckJSON: Record<string, any>;
    ink_colors: string[];
    deckList: string;
    deckID?: string;
    source?: string;
    setCode?: string; // Set code key (e.g. "TFC", "ROF") for built-in decks; set by developer in populate script
    gameFormats?: LorcanaGameFormat[];
    lastTimeGameFormatUpdatedAt?: string;
    isDeleted?: boolean;
}

// Interface for deck data
export interface IDeckDataEntity {
    _id?: string; // MongoDB ObjectId
    id: string; // Keep for compatibility
    userId: string;
    deck: {
        name: string;
        favourite: boolean;
        isBuiltInDeck: boolean;
        source?: string;
        setCode?: string; // Set code key (e.g. "TFC", "ROF") for built-in decks; set by developer in populate script
        deckJSON?: Record<string, any>[]; // Array of card objects
        ink_colors: string[]; // Array of ink colors
        gameFormats?: LorcanaGameFormat[];
    };
    isDeleted?: boolean;
    createdAt?: string; // ISO string format
    updatedAt?: string; // ISO string format
    lastTimeDeletedAt?: string; // ISO string format - tracks when deck was last soft-deleted
    lastTimeGameFormatUpdatedAt?: string; // ISO string format - tracks last legality refresh
}

export interface IServerSettingsEntity {
    _id?: string; // Fixed document id (e.g., "global")
    maxOngoingGames?: number;
    maintenanceAt?: string | null;
    gameFormatLastUpdatedAt?: string | null; // ISO string format
    currentSetId?: string;
}

export interface ILorcanaSetEntity {
    _id?: string;
    id: string;          // e.g. "set1"
    setName: string;     // e.g. "The First Chapter"
    abbreviation: string; // e.g. "TFC"
    releaseDate: string; // ISO date string e.g. "2023-09-01"
}

// --- Deck Stats ---

export type GameResult = 'win' | 'loss' | 'draw';

export interface IWinLossRecord {
    wins: number;
    losses: number;
    draws: number;
}

export interface IStatBlock {
    total: IWinLossRecord;
    otp: IWinLossRecord;   // On The Play (went first)
    otd: IWinLossRecord;   // On The Draw (went second)
}

export interface IColorMatchupRecord {
    opponentColors: string;   // sorted alphabetically, e.g. "amber/steel"
    total: IWinLossRecord;
    otp: IWinLossRecord;
    otd: IWinLossRecord;
}

export interface IStatBreakdown {
    matchmakingType: MatchmakingType;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;
    stats: IStatBlock;
    matchups: IColorMatchupRecord[];
    currentWinStreak: number;
    longestWinStreak: number;
    matchStats?: IStatBlock;               // Win/loss/draw at the MATCH level (Bo3 set)
    matchMatchups?: IColorMatchupRecord[]; // Matchup stats at the MATCH level
    currentMatchWinStreak?: number;
    longestMatchWinStreak?: number;
    byTurn: Record<number, IStatBlock>;        // game-level W/L/D keyed by ending turn number
    byTurnMatch: Record<number, IStatBlock>;   // match-level W/L/D keyed by ending turn number
}

export interface IRecentGameResult {
    gameId: string;
    result: GameResult;
    opponentColors: string;
    matchmakingType: MatchmakingType;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;
    otp: boolean;
    playedAt: string;             // ISO string
    turnNumber: number;           // engine round when the game ended; 0 = ended before the first round
}

export interface IDeckStatsEntity {
    _id?: string;
    deckId: string;
    userId: string;
    overall: IStatBlock;
    overallMatch?: IStatBlock;    // Overall match-level W/L/D
    overallByTurn: Record<number, IStatBlock>;       // game-level W/L/D keyed by ending turn number
    overallMatchByTurn: Record<number, IStatBlock>;  // match-level W/L/D keyed by ending turn number
    breakdowns: IStatBreakdown[];
    recentResults: IRecentGameResult[];
    updatedAt: string;            // ISO string
}

export interface IPlayerRankSnapshot {
    mmrBefore: IGlicko2Rating;
    mmrAfter: IGlicko2Rating;
    pointsBefore?: number;
    pointsAfter?: number;
    tierBefore?: string;   // pre-formatted string, e.g. "GlimmerCaller - 2"
    tierAfter?: string;
    streakBefore?: number;
    streakAfter?: number;
    isMasterIllumineer?: boolean;
    masterRankBefore?: number;  // leaderboard rank among Master Illumineers before game
    masterRankAfter?: number;   // leaderboard rank among Master Illumineers after game
}

// Interface for game record
export interface IPlayerSnapshot {
    userId: string;
    username: string;
    role: Role;            // Role enum value at time of game (e.g. "Common", "Legendary")
    avatar?: string;       // from preferences
    cardback?: string;     // from preferences
}

export interface IBo3SetEndResultEntity {
    endedReason: Bo3SetEndedReason;
    concedingPlayerId?: string;
    timeoutPlayerId?: string;
}

export interface IGameRecordEntity {
    _id?: string; // MongoDB ObjectId
    gameId: string; // Unique per finished game
    matchId: string; // Lobby or shared match identifier (same across Bo3)
    sequenceNumber: number; // 1 for Bo1, 1-3 for Bo3
    gameFormat: LorcanaGameFormat;
    gamesToWinMode: GamesToWinMode;
    matchmakingType?: MatchmakingType;
    player1Id: string;
    player2Id: string;
    player1DeckId: string;
    player2DeckId: string;
    player1DeckColors?: string[];  // e.g. ["amber", "steel"]
    player2DeckColors?: string[];
    winnerId: string | 'draw';
    firstPlayerId?: string;
    firstPlayerChooserId?: string;
    gameWinHistory: IGameWinHistory;
    bo3SetEndResult?: IBo3SetEndResultEntity;
    startedAt: string; // ISO string
    endedAt: string; // ISO string
    durationMs?: number;
    turnNumber?: number;
    endedReason?: string; // Game end reason (e.g., concede/timeout/rules)
    player1Lore: number; // Lore points at game end
    player2Lore: number; // Lore points at game end
    setId: string;        // Active Lorcana set at time of play (e.g. "set11")
    chatLog: ISerializedMessage[];
    player1Snapshot: IPlayerSnapshot;
    player2Snapshot: IPlayerSnapshot;
    // Optional ranking snapshots (populated for Ranked matchmaking)
    rankingConfigId?: string;   // composite "setId:vVersion" e.g. "WIL:v1" — references RANK_rankingConfig
    player1RankSnapshot?: IPlayerRankSnapshot;
    player2RankSnapshot?: IPlayerRankSnapshot;
}

// Interface for variant card preferences
export interface IVariantCardPreferencesEntity {
    _id?: string; // MongoDB ObjectId
    userId: string; // User ID this preference belongs to
    list: {
        cardId: string;
        variantCardId: string;
        rarity: Rarity;
        effect?: VariantCardEffect;
    }[];
    updatedAt?: string;
}

// --- Daily Game Stats (aggregated snapshots) ---

export interface IOtpOtdContextStats {
    matchmakingType: MatchmakingType;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;

    uniquePlayers: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;

    // Game-level stats (each individual game)
    totalGames: number;
    otpWins: number;          // games won by the player who went first in that game
    otdWins: number;          // games won by the player who went second in that game
    draws: number;

    // Match-level stats (a match = a Bo3 set; for Bo1: match === game)
    totalMatches: number;
    matchOtpWins: number;     // matches won by game-1 first player
    matchOtdWins: number;     // matches won by game-1 second player
    matchDraws: number;
}

export interface IArchetypeWinLossDraws {
    sideAWins: number;
    sideBWins: number;
    draws: number;
}

export interface IArchetypeMatchupStats {
    matchmakingType: MatchmakingType;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;
    sideA: string;          // lower alphabetically, e.g. "amber/steel"
    sideB: string;          // higher alphabetically, e.g. "amethyst/steel"

    uniquePlayers: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;

    // ---- Game-level ----
    games: number;                         // total games in this matchup
    total: IArchetypeWinLossDraws;         // all games (sum adds up to `games`)
    otp: IArchetypeWinLossDraws;           // subset where sideA went first
    otd: IArchetypeWinLossDraws;           // subset where sideA went second

    // ---- Match-level (Bo3 set; Bo1: match === game) ----
    totalMatches: number;
    matchTotal: IArchetypeWinLossDraws;
    matchOtp: IArchetypeWinLossDraws;      // subset where sideA's player went first in game 1
    matchOtd: IArchetypeWinLossDraws;
}

export interface IOtpOtdColorPairStats {
    matchmakingType: MatchmakingType;
    format: LorcanaGameFormat;
    mode: GamesToWinMode;
    setId: string;
    colorPair: string;        // sorted ink colors, e.g. "amber/steel"

    uniquePlayers: number;
    avgDurationMs: number | null;
    avgTurnNumber: number | null;

    // Game-level stats (each individual game, from this color pair's perspective)
    totalGames: number;
    total: { wins: number; losses: number; draws: number };
    otp: { wins: number; losses: number; draws: number };   // games where this color pair went first
    otd: { wins: number; losses: number; draws: number };   // games where this color pair went second

    // Match-level stats (a match = a Bo3 set; for Bo1: match === game)
    totalMatches: number;
    matchTotal: { wins: number; losses: number; draws: number };
    matchOtp: { wins: number; losses: number; draws: number };
    matchOtd: { wins: number; losses: number; draws: number };
}

export interface IDailyGameStatsEntity {
    _id?: string;
    date: string;               // "YYYY-MM-DD" (UTC) — unique key

    totalGames: number;
    uniquePlayers: number;

    byMatchmakingType: Record<string, number>;
    byFormat: Record<string, number>;
    byMode: Record<string, number>;
    byEndReason: Record<string, number>;
    bySetId: Record<string, number>;
    byHour: Record<string, number>;   // keys "0"–"23" (UTC hours)

    avgDurationMs: number | null;
    minDurationMs: number | null;
    maxDurationMs: number | null;

    minDurationMsBySetId: Record<string, number>;
    maxDurationMsBySetId: Record<string, number>;

    avgTurnNumber: number | null;

    firstPlayerWins: number;
    firstPlayerGames: number;     // games where firstPlayerId was known

    totalDraws: number;

    avgWinnerLore: number | null;
    avgLoserLore: number | null;
    avgLoreDifference: number | null;
    closeGames: number;           // non-draw games with lore diff <= 5

    otpOtdByContext: IOtpOtdContextStats[];
    otpOtdByColorPair: IOtpOtdColorPairStats[];
    archetypeMatchups: IArchetypeMatchupStats[];

    computedAt: string;           // ISO datetime
}

// Shared summary block reused by weekly and set rollup docs
export interface IRollupSummary {
    totalGames: number;
    uniquePlayers: number;      // upper bound — same player counted once per source day

    totalDraws: number;
    firstPlayerWins: number;
    firstPlayerGames: number;   // games where firstPlayerId was known
    closeGames: number;         // non-draw games where lore diff ≤ 5

    avgDurationMs: number | null;
    minDurationMs: number | null;
    maxDurationMs: number | null;
    avgTurnNumber: number | null;

    avgWinnerLore: number | null;
    avgLoserLore: number | null;
    avgLoreDifference: number | null;
}

// --- Weekly rollup (one document per ISO calendar week) ---

export interface IWeeklyGameStatsEntity extends IRollupSummary {
    _id?: string;
    weekId: string;         // "YYYY-Www", e.g. "2026-W14"  (ISO 8601)
    weekStart: string;      // "YYYY-MM-DD" Monday
    weekEnd: string;        // "YYYY-MM-DD" Sunday

    byMatchmakingType: Record<string, number>;
    byFormat: Record<string, number>;
    byMode: Record<string, number>;
    bySetId: Record<string, number>;

    otpOtdByContext: IOtpOtdContextStats[];
    otpOtdByColorPair: IOtpOtdColorPairStats[];
    archetypeMatchups: IArchetypeMatchupStats[];

    computedAt: string;
}

// --- Set rollup (one document per Lorcana set — all-time stats) ---

export interface ISetGameStatsEntity extends IRollupSummary {
    _id?: string;
    setId: string;

    // byMatchmakingType / byFormat / byMode derived from otpOtdByContext entries for this set
    byMatchmakingType: Record<string, number>;
    byFormat: Record<string, number>;
    byMode: Record<string, number>;

    // Context arrays already scoped to this setId only
    otpOtdByContext: IOtpOtdContextStats[];
    otpOtdByColorPair: IOtpOtdColorPairStats[];
    archetypeMatchups: IArchetypeMatchupStats[];

    computedAt: string;
}

export interface IEmailWhitelistEntry {
    _id?: string; // MongoDB ObjectId
    email: string;
    createdAt?: string;
}

// --- Player Ranking ---

/**
 * Persisted document for a single player's ranking data.
 * Rankings are stored per-player. Each ranking key (matchmakingType:format:mode)
 * maps to an IRankingEntry.
 */
export interface IPlayerRankingEntity {
    _id?: string; // MongoDB ObjectId
    userId: string; // Unique per player
    /** Map from ranking key (e.g. "Ranked:core:bestOfOne") to that player's entry */
    rankings: Record<string, IRankingEntry>;
    updatedAt: string; // ISO string
}

// --- Ranking Config ---

// --- Wallet & Tix ---

export interface IWeeklyRewardThreshold {
    minGames: number;    // inclusive lower bound of bracket
    multiplier: number;  // 0 = no reward, 1.0 = 100%, 1.2 = 120%
}

export interface ITierSubTierReward {
    tier: number;           // RankTier enum value (0–4)
    subTier: number | null; // null for Master Illumineer (has no sub-tiers)
    tix: number;
}

export interface IWeeklyMiTopReward {
    topPercent: number;  // e.g. 5 | 10 | 25 | 50 — "in the top X% of MI players"
    tix: number;         // base tix for this bracket (before games multiplier)
}

export interface IWeeklyRewardConfig {
    enabled: boolean;
    tixByTierAndSubTier: ITierSubTierReward[];
    gamesThresholds: IWeeklyRewardThreshold[];  // sorted ascending by minGames
    eligibleMatchmakingTypes: string[];         // e.g. ['Ranked']
    modeMultipliers?: Record<string, number>;  // GamesToWinMode string → multiplier, e.g. { "bestOfThree": 1.1 }. Absent keys default to 1.0.
    miTopRewards?: IWeeklyMiTopReward[];  // sorted ascending by topPercent; most exclusive checked first
}

export interface ISeasonEndRewardConfig {
    enabled: boolean;
    tixByTier: Record<number, number>;  // RankTier enum value (0–4) → tix for finishing at that tier
}

export interface ISeasonConfig {
    // Soft reset rule is fixed by design: drop one tier, sub-tier 1, streak 0, MMR untouched.
    endReward: ISeasonEndRewardConfig;
}

export interface ISeasonHistoryEntry {
    userId: string;
    seasonId: string;       // e.g. "set12:v1"
    snapshotAt: string;     // ISO timestamp
    finalRankings: Record<string, unknown>;  // copy of IRankingEntry map at time of reset
}

/**
 * Versioned ranking configuration document.
 * Only one document has isActive: true at any time.
 * On reload a new document is inserted with version = maxVersion + 1.
 */
export interface IRankingConfigEntity {
    _id?: ObjectId;
    version: number;
    createdAt: Date;
    isActive: boolean;
    validFrom: Date;
    validTo: Date;
    setId: string;  // references lorcanaSets collection
    RANK_tierProgression: ITierDefinition[];
    RANK_streakBonuses: IStreakBonus[];
    weeklyRewardConfig?: IWeeklyRewardConfig;
    seasonConfig?: ISeasonConfig;
}

// Re-export so callers don't need to import from two places
export type { IGlicko2Rating, IRankingEntry, RankTier, ITierDefinition, IStreakBonus };
