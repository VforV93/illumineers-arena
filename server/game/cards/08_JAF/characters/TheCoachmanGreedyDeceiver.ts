import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { KeywordName } from '../../../core/Constants';

// rules_text: WILD RIDE While 2 or more characters of yours are exerted, this character gets +2 <STRENGTH> and gains Evasive.
export default class TheCoachmanGreedyDeceiver extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '140_JAF',
            internalName: 'the coachman_greedy deceiver',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[WILD RIDE] While 2 or more characters of yours are exerted, this character gets +2 <STRENGTH> and gains Evasive.',
            condition: (context) => context.player.getPlayCharacters({ condition: (card) => card.isCharacter() && card.exerted }).length >= 2,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: [AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
            AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })]
        });
    }
}
