import type { Player } from '../Player';

export interface IPassAbilityHandler {
    buttonText: string;
    arg: string;
    hasBeenShown: boolean;
    playerChoosing: Player;
    handler: () => void;
}