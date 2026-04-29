import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BRUTE While this character has damage, he gets +3.
// flavor_text: Always keep him in front of you. And downwind, if possible.

export default class ScroopBackstabber extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '122_INK',
            internalName: 'scroop_backstabber',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BRUTE] While this character has damage, he gets +3 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.damage > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 3,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
