import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: PEER INTO THE DEPTHS — Look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.
// flavor_text: Perfect for mixing potions and stealing voices.

export default class UrsulaSCauldron extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '67_TFC',
            internalName: 'ursula\'s cauldron',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[PEER INTO THE DEPTHS] <EXERT> — Look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                activePromptTitle: 'Choose a card to put on the top of your deck.',
                searchCount: 2,
                selectCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
            }),
        });
    }
}
