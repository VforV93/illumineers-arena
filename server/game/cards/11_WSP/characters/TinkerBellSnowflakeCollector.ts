import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { KeywordName } from '../../../core/Constants';

export default class TinkerBellSnowflakeCollector extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '48_WSP',
            internalName: 'tinker bell_snowflake collector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FLURRY OF DELIGHT] While you have 4 or more cards in your hand, this character gains Evasive.',
            matchTarget: (card, context) => card === context.source && card.owner.hand.length >= 4,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });

        registrar.addConstantAbility({
            title: '[SPECTACULAR FIND] While you have 7 or more cards in your hand, this character gets +3 <LORE>.',
            matchTarget: (card, context) => card === context.source && card.owner.hand.length >= 7,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 3,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}