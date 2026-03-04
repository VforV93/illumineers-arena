// rules_text: UNEARTHED When you play this character, each opponent draws a card.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class EarthGiantLivingMountain extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '41_SSK',
            internalName: 'earth giant_living mountain',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[UNEARTHED] When you play this character, each opponent draws a card.',
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                target: context.player.opponent,
                amount: 1,
            })),
        });
    }
}
