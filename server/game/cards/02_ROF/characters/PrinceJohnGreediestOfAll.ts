import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) I SENTENCE YOU Whenever your opponent discards 1 or more cards, you may draw a card for each card discarded.
// flavor_text: Taxes! Taxes! Beautiful, lovely taxes!

export default class PrinceJohnGreediestOfAll extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '89_ROF',
            internalName: 'prince john_greediest of all',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I SENTENCE YOU] Whenever your opponent discards 1 or more cards, you may draw a card for each card discarded.',
            optional: true,
            when: {
                onCardsDiscardedFromHand: (event, context) =>
                    event.player === context.source.controller.opponent,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                amount: context.event.amount ?? 1,
            })),
        });
    }
}
