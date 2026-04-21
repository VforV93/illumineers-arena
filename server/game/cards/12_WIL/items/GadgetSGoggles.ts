import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Enhanced Vision\ {E}, 1 {I} — Look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.
// flavor_text: Dale: "Do you see anything, Gadget?" Gadget: "Yeah, but I wish I didn't."

export default class GadgetSGoggles extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '168_WIL',
            internalName: 'gadget\'s goggles',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Enhanced Vision] <EXERT>, 1 <INK_COST> — Look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                activePromptTitle: 'Choose a card to put on the top of your deck.',
                searchCount: 2,
                selectCount: 1,
                revealSelected: true,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
            }),
        });
    }
}
