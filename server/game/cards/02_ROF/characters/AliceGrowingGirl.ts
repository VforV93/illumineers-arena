import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AliceGrowingGirl extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '137_ROF',
            internalName: 'alice_growing girl',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[GOOD ADVICE] Your other characters gain Support.',
            matchTarget: (card, context) =>
                card.controller === context.source.controller && card.uuid !== context.source.uuid && card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support })
        });

        registrar.addConstantAbility({
            title: '[WHAT DID I DO?] While this character has 10 <STRENGTH> or more, she gets +4 <LORE>.',
            condition: (context) => context.source.getStrength() >= 10,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 4,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
