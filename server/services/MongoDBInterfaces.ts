import type { Rarity } from '../game/core/Constants';
import type { Role, RoleSource } from '../utils/RoleUtils';
import type { GamesToWinMode, IGameWinHistory, LorcanaGameFormat, Bo3SetEndedReason } from '../LorcanaGameFormat';
import type { ISerializedMessage } from '../game/Interfaces';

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


// Interface for matchups a win here means the OP wins not opponents wins.
export interface IMatchupStatEntity {
    deckId: string;
    wins: number;
    losses: number;
    draws: number;
}

// Updated stats interface
export interface IDeckStatsEntity {
    wins: number;
    losses: number;
    draws: number;
    statsByMatchup?: IMatchupStatEntity[];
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
    stats?: IDeckStatsEntity;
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

// Interface for game record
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
    matchmakingType?: string;
    player1Id: string;
    player2Id: string;
    player1DeckId: string;
    player2DeckId: string;
    winnerId: string | 'draw';
    firstPlayerId?: string;
    gameWinHistory: IGameWinHistory;
    bo3SetEndResult?: IBo3SetEndResultEntity;
    startedAt: string; // ISO string
    endedAt: string; // ISO string
    durationMs?: number;
    turnNumber?: number;
    endedReason?: string; // Game end reason (e.g., concede/timeout/rules)
    currentSetId: string;
    chatLog: ISerializedMessage[];
}

// Interface for variant card preferences
export interface IVariantCardPreferencesEntity {
    _id?: string; // MongoDB ObjectId
    userId: string; // User ID this preference belongs to
    list: {
        cardId: string;
        variantCardId: string;
        rarity: Rarity;
    }[];
    updatedAt?: string;
}

export interface IEmailWhitelistEntry {
    _id?: string; // MongoDB ObjectId
    email: string;
    createdAt?: string;
}
