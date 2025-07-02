import type { IUser } from '../../Settings';
import type { GameMode } from '../../GameMode';
import type { CardDataGetter } from '../../utils/cardData/CardDataGetter';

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