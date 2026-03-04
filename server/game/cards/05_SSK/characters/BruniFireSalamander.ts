// rules_text: PARTING GIFT When this character is banished, you may draw a card.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BruniFireSalamander extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '40_SSK',
            internalName: 'bruni_fire salamander',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[PARTING GIFT] When this character is banished, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
