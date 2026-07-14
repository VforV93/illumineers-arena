import { ActionCard } from '../../../core/card/ActionCard';


// rules_text: Shuffle your deck, then reveal the top card. If it's an action card, you may play it for free. Otherwise, put it on the bottom of your deck, then each opponent loses 1 lore and you gain 1 lore.
// flavor_text: The vision showed the city but not the source of its power.

export default class PropheticVision extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '137_ATV',
            internalName: 'prophetic vision',
        };
    }
}
