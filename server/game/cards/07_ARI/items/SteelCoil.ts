import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { EventName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: METALLIC FLOW During your turn, whenever a card is put into your inkwell, you may draw a card, then choose and discard a card.
// flavor_text: As the coil clicked onto Shanzay's arm, she felt a strengthened sense of clarity.

export default class SteelCoil extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '203_ARI',
            internalName: 'steel coil',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[METALLIC FLOW] During your turn, whenever a card is put into your inkwell, you may draw a card, then choose and discard a card.',
            optional: true,
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.source.owner &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: ctx.player,
                    amount: 1
                }))
            ])
        });
    }
}
