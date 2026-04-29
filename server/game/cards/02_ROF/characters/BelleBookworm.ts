import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: USE YOUR IMAGINATION While an opponent has no cards in their hand, this character gets +2.
// flavor_text: There's nothing more tempting than a pile of unread books.

export default class BelleBookworm extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '71_ROF',
            internalName: 'belle_bookworm',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[USE YOUR IMAGINATION] While an opponent has no cards in their hand, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.opponent.hand.length === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
