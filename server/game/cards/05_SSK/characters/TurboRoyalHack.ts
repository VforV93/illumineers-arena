// rules_text: Rush (This character can challenge the turn they're played.)
// GAME JUMP This character also counts as being named King Candy for Shift.
// Note: The Rush keyword is handled automatically. The GAME JUMP effect is data-driven
//       via `also_known_as_for_shift: ["King Candy"]` in the card JSON.

import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TurboRoyalHack extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '106_SSK',
            internalName: 'turbo_royal hack',
        };
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        // GAME JUMP: this character counts as being named King Candy for Shift.
        // Handled data-side via also_known_as_for_shift in card JSON — no code required.
    }
}
