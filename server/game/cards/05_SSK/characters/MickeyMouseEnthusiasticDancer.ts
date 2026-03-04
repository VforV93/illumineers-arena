// rules_text: PERFECT PARTNERS While you have a character named Minnie Mouse in play, this character gets +2 <STRENGTH>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MickeyMouseEnthusiasticDancer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '112_SSK',
            internalName: 'mickey mouse_enthusiastic dancer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PERFECT PARTNERS] While you have a character named Minnie Mouse in play, this character gets +2 <STRENGTH>.',
            condition: (context) => context.source.owner.getPlayCharacters({ condition: (c) => c.title === 'Minnie Mouse' }).length > 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0
            })
        });
    }
}
