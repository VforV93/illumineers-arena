import type { IShiftFromOutOfPlayActionProperties } from '../core/ability/PlayCardAction';
import type { IShiftPlayActionProperties } from '../core/ability/PlayCardAction';
import type { Card } from '../core/card/Card';
import type Game from '../core/Game';
import { PlayShiftCharacterAction } from './PlayShiftCharacterAction';

/**
 * Play action for shifting a character from an out-of-play zone (e.g. discard) onto
 * a same-named character already in play. Used by Metamorphosis ("Shift a character
 * from your discard for free.").
 *
 * Extends {@link PlayShiftCharacterAction} but accepts {@link IShiftFromOutOfPlayActionProperties}
 * so the play type is recorded as {@link PlayType.PlayFromOutOfPlayShift} instead of
 * {@link PlayType.PlayFromHandShift}.  All shift logic (target prompt, ShiftStepsSystem,
 * Bodyguard handling, etc.) is inherited unchanged.
 */
export class PlayShiftCharacterFromOutOfPlayAction extends PlayShiftCharacterAction {
    public constructor(game: Game, card: Card, properties: IShiftFromOutOfPlayActionProperties) {
        // Cast to IShiftPlayActionProperties for the parent constructor.
        // The only structural difference is `playType`; at runtime the parent stores
        // `propertiesWithDefaults.playType` which will be PlayFromOutOfPlayShift.
        super(game, card, properties as unknown as IShiftPlayActionProperties);
    }
}
