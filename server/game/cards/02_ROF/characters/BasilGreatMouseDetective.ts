import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Basil.) THERE'S ALWAYS A CHANCE If you used Shift to play this character, you may draw 2 cards when he enters play.
// flavor_text: A solution always presents itself.

export default class BasilGreatMouseDetective extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '138_ROF',
            internalName: 'basil_great mouse detective',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THERE\'S ALWAYS A CHANCE] If you used Shift to play this character, you may draw 2 cards when he enters play.',
            optional: true,
            when: {
                onShiftDeclared: (event, context) =>
                    event.context.player === context.source.controller &&
                    event.shiftingCharacter === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
        });
    }
}
