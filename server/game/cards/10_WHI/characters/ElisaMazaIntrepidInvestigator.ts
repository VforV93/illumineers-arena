import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar, ICharacterCard } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SPECIAL DETAIL While you have 2 or more other characters in play with 5 <STRENGTH> or more, this character gets +2 <STRENGTH>.

export default class ElisaMazaIntrepidInvestigator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '122_WHI',
            internalName: 'elisa maza_intrepid investigator',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SPECIAL DETAIL] While you have 2 or more other characters in play with 5 <STRENGTH> or more, this character gets +2 <STRENGTH>.',
            condition: (context) =>
                context.source.controller.getPlayCharacters({
                    condition: (card) => card !== context.source && (card as ICharacterCard).getStrength() >= 5
                }).length >= 2,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
