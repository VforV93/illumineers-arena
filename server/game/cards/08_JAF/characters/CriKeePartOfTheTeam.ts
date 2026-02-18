import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: AT HER SIDE While you have 2 or more other exerted characters in play, this character gets +2.
export default class CriKeePartOfTheTeam extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '131_JAF',
            internalName: 'cri-kee_part of the team',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[AT HER SIDE] While you have 2 or more other exerted characters in play, this character gets +2 <LORE>.',
            condition: (context) => context.player.getPlayCharacters({ condition: (card) => card.isCharacter() && card !== context.source && card.exerted }).length >= 2,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 2,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
