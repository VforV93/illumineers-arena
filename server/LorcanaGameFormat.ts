export enum LorcanaGameFormat {
    Core = 'core',
    NextSetPreview = 'nextSetPreview',
    Infinity = 'infinity',
}

export enum GamesToWinMode {
    BestOfOne = 'bestOfOne',
    BestOfThree = 'bestOfThree',
}

export enum MatchmakingType {
    Custom = 'Custom',
    Private = 'Private',
    Quick = 'Quick',
    Ranked = 'Ranked',
    Bot = 'Bot'
}

export enum RematchMode {
    Regular = 'regular',
    Reset = 'reset',
    Bo1ConvertToBo3 = 'bo1ConvertToBo3',
    NewBo3 = 'newBo3',
}


export enum Bo3SetEndedReason {
    Concede = 'concede',
    OnePlayerLobbyTimeout = 'onePlayerLobbyTimeout',
    BothPlayersLobbyTimeout = 'bothPlayersLobbyTimeout',
    WonTwoGames = 'wonTwoGames',
}

interface IBo3ConcedeResult {
    endedReason: Bo3SetEndedReason.Concede;
    concedingPlayerId: string;
}

interface IBo3OnePlayerTimeoutResult {
    endedReason: Bo3SetEndedReason.OnePlayerLobbyTimeout;
    timeoutPlayerId: string;
}

interface IBo3BothPlayersTimeoutResult {
    endedReason: Bo3SetEndedReason.BothPlayersLobbyTimeout;
}

interface IBo3WonGamesResult {
    endedReason: Bo3SetEndedReason.WonTwoGames;
}

type IBo3SetEndResult = IBo3ConcedeResult | IBo3OnePlayerTimeoutResult | IBo3BothPlayersTimeoutResult | IBo3WonGamesResult;

interface IBestOfOneHistory {
    gamesToWinMode: GamesToWinMode.BestOfOne;
    lastWinnerId?: string;

    /** Tracks if either player changed their deck since the last game (for first player selection) */
    deckChangedSinceLastGame?: boolean;
}

export interface IBestOfThreeHistory {
    gamesToWinMode: GamesToWinMode.BestOfThree;

    /** The current game number (1, 2, or 3) */
    currentGameNumber: number;

    /** Array of player IDs who won each game, or 'draw' for drawn games */
    winnerIdsInOrder: (string | 'draw')[];

    /**
     * Player who took the first turn in game 1 of this set (including Bo1→Bo3 convert: first physical game).
     * Used for match-level OTP stats; per-game records still use each game's `initialFirstPlayer`.
     */
    game1FirstPlayerId?: string;

    /** How the set ended (concede, timeout, or won games). Undefined if set is ongoing. */
    setEndResult?: IBo3SetEndResult;

    /** Map of player IDs to usernames, initialized when game 1 starts */
    playerNames?: Record<string, string>;
}

export type IGameWinHistory = IBestOfOneHistory | IBestOfThreeHistory;


// Stats

export enum StatsSource {
    IllumineersArena = 'IllumineersArena',
    // SwuStats = 'SWUStats'
}

export enum StatsSaveStatus {
    Warning = 'Warning',
    Error = 'Error',
    Success = 'Success'
}
export interface IStatsMessageFormat {
    type: StatsSaveStatus;
    source: StatsSource;
    message: string;
}