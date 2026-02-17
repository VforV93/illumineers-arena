import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LEARNING THE ROPES This character can't challenge unless you have a Captain character in play.
// flavor_text: You wanna tell me I don't know what I'm doing? I know I don't!

export default class MoanaSelfTaughtSailor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '117_AZS',
            internalName: 'moana_self-taught sailor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LEARNING THE ROPES] This character can\'t challenge unless you have a Captain character in play.',
            condition: (context) => !context.source.owner.hasSomePlayCharacter({
                condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Captain)
            }),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Attack
            })
        });
    }
}
