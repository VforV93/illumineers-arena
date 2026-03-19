import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MadamMimTrulyMarvelous extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '55_AZS',
            internalName: 'madam mim_truly marvelous',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[OH, BAT GIZZARDS] 2 <INK_COST>, Choose and discard a card — Gain 1 lore.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.discardCardFromOwnHand(),
            ],
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}
