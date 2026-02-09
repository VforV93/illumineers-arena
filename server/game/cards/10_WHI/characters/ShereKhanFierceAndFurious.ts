import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Shere Khan.) WILD RAGE 1 <INK_COST>, Deal 1 damage to this character — Ready this character. He can't quest for the rest of this turn.

export default class ShereKhanFierceAndFurious extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '128_WHI',
            internalName: 'shere khan_fierce and furious',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[WILD RAGE] 1 <INK_COST>, Deal 1 damage to this character — Ready this character. He can\'t quest for the rest of this turn.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1), AbilityHelper.costs.dealDamageSpecific(1, this)],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                // AbilityHelper.immediateEffects.damage((ctx) => ({ amount: 1, target: ctx.source })),
                AbilityHelper.immediateEffects.ready(),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.Quest
                    })
                })
            ])
        });
    }
}
