// rules_text: ROWDY GUEST Damaged characters can't challenge this character.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class EdHystericalPartygoer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '81_SSK',
            internalName: 'ed_hysterical partygoer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ROWDY GUEST] Damaged characters can\'t challenge this character.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
                restrictedActionCondition: (context) => context.source.isCharacter() && context.source.damage > 0,
            }),
        });
    }
}
