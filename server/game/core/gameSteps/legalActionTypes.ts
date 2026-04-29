import type { PlayType } from '../Constants.js';

/**
 * An entry in the legal-activated-abilities map stored on Player.
 * Used by ActionWindow to communicate which activated abilities (and alternate-play
 * actions) are legal for a given card, and consumed by directAction in Game.js to
 * look up the correct action instance by stable fingerprint.
 */
export interface LegalActivatedAbilityEntry {
    abilityUuid: string;
    title: string;
    playType?: PlayType | null;
    isAlternatePlay?: boolean;
}

/**
 * A printed-text ability entry stored on Card.
 * Used by addPrintedTextAbility and the printedTextAbilities array.
 */
export interface IPrintedTextAbility {
    name?: string;
    text: string;
}
