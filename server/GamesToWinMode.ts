import type { GamesToWinMode } from './LorcanaGameFormat';


/** Reason a Best-of-Three set ended (for client display). */
export enum Bo3SetEndedReason {
    Concede = 'concede',
    OnePlayerLobbyTimeout = 'onePlayerLobbyTimeout',
    BothPlayersLobbyTimeout = 'bothPlayersLobbyTimeout',

    /** Neither player confirmed "Ready for Next Game" within the timeout. */
    BetweenGamesTimeout = 'betweenGamesTimeout',
    WonTwoGames = 'wonTwoGames',
}

export interface IBo3ConcedeResult {
    endedReason: Bo3SetEndedReason.Concede;
    concedingPlayerId: string;
}

export interface IBo3OnePlayerTimeoutResult {
    endedReason: Bo3SetEndedReason.OnePlayerLobbyTimeout;
    timeoutPlayerId: string;
}

export interface IBo3BothPlayersTimeoutResult {
    endedReason: Bo3SetEndedReason.BothPlayersLobbyTimeout;
}

export interface IBo3BetweenGamesTimeoutResult {
    endedReason: Bo3SetEndedReason.BetweenGamesTimeout;
}

export interface IBo3WonGamesResult {
    endedReason: Bo3SetEndedReason.WonTwoGames;
}

export type IBo3SetEndResult =
  | IBo3ConcedeResult
  | IBo3OnePlayerTimeoutResult
  | IBo3BothPlayersTimeoutResult
  | IBo3BetweenGamesTimeoutResult
  | IBo3WonGamesResult;

export interface IWinHistory {
    gamesToWinMode: GamesToWinMode;
    winsPerPlayer: Record<string, number>;
    currentGameNumber: number;
    playerNames: Record<string, string>;
    setEndResult?: IBo3SetEndResult | null;
}
