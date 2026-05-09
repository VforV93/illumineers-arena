import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class NalaUndauntedLioness extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '173_FAB',
            internalName: 'nala_undaunted lioness',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[DETERMINED DIVERSION]',
            text: 'While this character has no damage, she gets +1<LORE> and gains Resist +1.'
        });

        registrar.addConstantAbility({
            title: '[DETERMINED DIVERSION] While this character has no damage, she gets +1<LORE> and gains Resist +1.',
            hideFromPanel: true,
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });

        registrar.addConstantAbility({
            title: '[DETERMINED DIVERSION] While this character has no damage, she gets +1<LORE> and gains Resist +1.',
            hideFromPanel: true,
            condition: (context) => context.source.damage === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
        });
    }
}

