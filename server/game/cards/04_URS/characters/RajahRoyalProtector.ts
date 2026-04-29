import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STEADY GAZE While you have no cards in your hand, characters with cost 4 or less can't challenge this character.
// flavor_text: As regal as his namesake and just as powerful.

export default class RajahRoyalProtector extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_URS',
            internalName: 'rajah_royal protector',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STEADY GAZE] While you have no cards in your hand, characters with cost 4 or less can\'t challenge this character.',
            condition: (context) => context.source.controller.hand.length === 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
                restrictedActionCondition: (attackContext, _source) =>
                    attackContext.source.isCharacter() &&
                    attackContext.source.hasCost() &&
                    attackContext.source.cost <= 4,
            }),
        });
    }
}
