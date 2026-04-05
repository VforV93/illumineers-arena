import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS MISSION IS CURSED This character can't ready at the start of your turn.
//             I GOT YOUR BACK 2 <INK_COST> — Ready this character. He can't quest for the rest of this turn.
export default class MauiWhale extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '114_INK',
            internalName: 'maui_whale',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[THIS MISSION IS CURSED] This character can\'t ready at the start of your turn.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
            }),
        });

        registrar.addActionAbility({
            title: '[I GOT YOUR BACK] 2 <INK_COST> — Ready this character. He can\'t quest for the rest of this turn.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(2)],
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.source,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                })),
            ]),
        });
    }
}
