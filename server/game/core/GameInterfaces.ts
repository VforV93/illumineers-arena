import type { IUser } from '../../Settings';
import type { GameMode } from '../../GameMode';
import type { CardDataGetter } from '../../utils/cardData/CardDataGetter';
import type { Lobby } from '../../gamenode/Lobby';

export interface GameConfiguration {
    id: string;
    name: string;
    owner: string;
    players: IUser[];
    spectators?: IUser[];
    allowSpectators: boolean;
    gameMode: GameMode;
    cardDataGetter: CardDataGetter;
    useActionTimer?: boolean;
    pushUpdate: () => void;
    buildSafeTimeout: (callback: () => void, delayMs: number, errorMessage: string) => NodeJS.Timeout;
    userTimeoutDisconnect: (userId: string) => void;
}

export interface GameOptions {
    router: Lobby;
}