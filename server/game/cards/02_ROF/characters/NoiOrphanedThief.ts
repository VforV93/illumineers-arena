import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HIDE AND SEEK While you have an item in play, this character gains Resist +1 and Ward. (Damage dealt to this character is reduced by 1. Opponents can't choose this character except to challenge.)

export default class NoiOrphanedThief extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '155_ROF',
            internalName: 'noi_orphaned thief',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[HIDE AND SEEK]',
            text: 'While you have an item in play, this character gains Resist +1 and Ward.'
        });

        registrar.addConstantAbility({
            title: '[HIDE AND SEEK] While you have an item in play, this character gains Resist +1.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.getPlayItems().length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });

        registrar.addConstantAbility({
            title: '[HIDE AND SEEK] While you have an item in play, this character gains Ward.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.getPlayItems().length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });
    }
}
