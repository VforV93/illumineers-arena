import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HAPPY HELPER While this character has no damage, he gets +2 and gains Support.
export default class PlutoTriedAndTrue extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '28_JAF',
            internalName: 'pluto_tried and true',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HAPPY HELPER] While this character has no damage, he gets +2 <STRENGTH> and gains Support.',
            condition: (context) => context.source.damage === 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: [AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }), AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support })],
        });
    }
}
