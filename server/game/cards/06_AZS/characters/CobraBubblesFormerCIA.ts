import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CobraBubblesFormerCIA extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '188_AZS',
            internalName: 'cobra bubbles_former cia',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[THINK ABOUT WHAT\'S BEST] <EXERT>, 2 <INK_COST> — Draw a card, then choose and discard a card.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            then: {
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand({ amount: 1 }),
            },
        });
    }
}
