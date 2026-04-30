import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: IT'LL TURN OUT ALL RIGHT When you play this character, if you have a character named Lumiere or Cogsworth in play, you may draw a card.

export default class MrsPottsEnchantedTeapot extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '52_URS',
            internalName: 'mrs. potts_enchanted teapot',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IT\'LL TURN OUT ALL RIGHT] When you play this character, if you have a character named Lumiere or Cogsworth in play, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.hasCardInPlayWithTitle('Lumiere', CardType.Character) ||
                    context.player.hasCardInPlayWithTitle('Cogsworth', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
