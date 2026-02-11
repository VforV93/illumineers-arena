import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MickeyMouseBraveLittlePrince extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '111_FAB',
            internalName: 'mickey mouse_brave little prince',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CROWNING ACHIEVEMENT] While this character has a card under him, he gets +3 <STRENGTH>, +3 <WILLPOWER>, and +3 <LORE>.',
            condition: (context) => context.source.hasCardUnder(),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 3,
                willpower: 3,
                lore: 3,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
