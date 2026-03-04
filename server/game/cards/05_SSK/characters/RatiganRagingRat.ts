// rules_text: NOTHING CAN STAND IN MY WAY While this character has damage, he gets +2 <STRENGTH>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RatiganRagingRat extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '113_SSK',
            internalName: 'ratigan_raging rat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NOTHING CAN STAND IN MY WAY] While this character has damage, he gets +2 <STRENGTH>.',
            condition: (context) => context.source.damage > 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0
            })
        });
    }
}
