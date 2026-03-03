// rules_text: OH, MY LAND! When you play this character, if you have a location in play, draw a card.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FixItFelixJrDelightedSightseer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '17_SSK',
            internalName: 'fix-it felix, jr._delighted sightseer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[OH, MY LAND!] When you play this character, if you have a location in play, draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasSomePlayLocation(),
                onTrue: AbilityHelper.immediateEffects.draw(),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
