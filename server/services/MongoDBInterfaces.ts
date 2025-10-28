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

export interface IUserDataEntity {
    _id?: string; // MongoDB ObjectId
    id: string; // Keep for compatibility
    username: string;
    preferences?: UserPreferences;
    swuStatsRefreshToken?: string;
    showWelcomeMessage: boolean;
    needsUsernameChange?: boolean;
    moderation?: IModerationAction;
}

export interface IFeMatchupStatEntity extends IMatchupStatEntity {
    leaderMelee: string;
    baseMelee: string;
}

// Interface for matchups a win here means the OP wins not opponents wins.
export interface IMatchupStatEntity {
    leaderId: string;
    baseId: string;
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
    cardback?: string;
    avatar?: number;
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
    lastLogin: string;
    createdAt: string;
    usernameLastUpdatedAt?: string; // When username was set/changed
    preferences?: UserPreferences;
}

export interface ILocalStorageDeckData {
    name: string;
    favourite: boolean;
    deckJSON: Record<string, any>;
    ink_colors: string[];
    deckList: string;
    deckID?: string;
    source?: string;
}

// Interface for deck data
export interface IDeckDataEntity {
    _id?: string; // MongoDB ObjectId
    id: string; // Keep for compatibility
    userId: string;
    deck: {
        leader: { id: string };
        base: { id: string };
        name: string;
        favourite: boolean;
        deckLink: string;
        deckLinkID: string;
        source?: string;
    };
    stats?: IDeckStatsEntity;
}

// Interface for game record
export interface IGameRecordEntity {
    _id?: string; // MongoDB ObjectId
    id: string; // Keep for compatibility
    player1: string;
    player2: string;
    firstInitiativePlayer: string;
    winner: string;
    winnerBaseHealthRemaining: number;
    player1LeaderId: string;
    player1BaseId: string;
    player2LeaderId: string;
    player2BaseId: string;
    timestampStart: Date;
    timestampEnd: Date;
}

// OAuth Link interface
export interface IOAuthLinkEntity {
    _id?: string; // MongoDB ObjectId
    provider: string;
    providerId: string;
    userId: string;
    createdAt: Date;
}

// Email Link interface
export interface IEmailLinkEntity {
    _id?: string; // MongoDB ObjectId
    email: string;
    userId: string;
    createdAt: Date;
}
