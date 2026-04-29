import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YES, I'M INTIMIDATING While one or more opponents have no cards in their hands, this character gets +3.
// flavor_text: Don't I deserve the best?

export default class GastonSchemingSuitor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '83_ROF',
            internalName: 'gaston_scheming suitor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YES, I\'M INTIMIDATING] While one or more opponents have no cards in their hands, this character gets +3 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.opponent.hand.length === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 3,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
