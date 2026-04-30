import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OVERLY CAUTIOUS While this character has no damage, he gets +2.
// flavor_text: You, there! Keep that fighting away from here! It is imperative that I write to the Emperor.

export default class ChiFuImperialAdvisor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '177_URS',
            internalName: 'chi-fu_imperial advisor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OVERLY CAUTIOUS] While this character has no damage, he gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
