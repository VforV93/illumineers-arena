import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Suction Technology\ {E}, 2 {I} — Draw a card, then choose and discard a card.
// flavor_text: "All right, just let me adjust the trajectory." —Gadget Hackwrench

export default class PlungerCrossbow extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '200_WIL',
            internalName: 'plunger crossbow',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Suction Technology] <EXERT>, 2 <INK_COST> — Draw a card, then choose and discard a card.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({ target: context.player }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: ctx.player,
                    amount: 1,
                })),
            ]),
        });
    }
}
