import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { InkColor, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MickeyMouseAmberChampion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '23_WHI',
            internalName: 'mickey mouse_amber champion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LEADING THE WAY] Your other Amber characters get +2<WILLPOWER>.',
            matchTarget: (card, context) => card.owner === context.source.owner && card !== context.source && card.isCharacter() && card.inkColors.includes(InkColor.Amber),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 2,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });

        registrar.addConstantAbility({
            title: '[FRIENDLY CHORUS] While you have 2 or more other Amber characters in play, this character gains Singer 8.',
            condition: (context) => context.source.owner.getPlayCards().filter((card) => card.isCharacter() && card !== context.source && card.inkColors.includes(InkColor.Amber)).length >= 2,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Singer, amount: 8 })
        });
    }
}

