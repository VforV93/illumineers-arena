// rules_text: BROTHERS FOREVER While this character is exerted, your characters named Koda can't be challenged.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KenaiBigBrother extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '5_SSK',
            internalName: 'kenai_big brother',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BROTHERS FOREVER] While this character is exerted, your characters named Koda can\'t be challenged.',
            condition: (context) => context.source.exerted === true,
            matchTarget: (card, context) => card.isCharacter() && card.owner === context.source.owner && card.title.toLowerCase() === 'koda',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
