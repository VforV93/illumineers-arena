import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: LOOKING FOR THIS? Whenever you play another item, you may pay 1 to draw a card.
// flavor_text: The solution you need could be just a few adjustments away.

export default class MauriceSWorkshop extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '168_ROF',
            internalName: 'maurice\'s workshop',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOOKING FOR THIS?] Whenever you play another item, you may pay 1 to draw a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card !== context.source &&
                    event.card.isItem() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 1,
            })),
            ifYouDo: () => ({
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw(),
            }),
        });
    }
}
