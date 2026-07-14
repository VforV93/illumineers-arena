import { ItemCard } from '../../../core/card/ItemCard';


// rules_text: \Knock, Knock\ This item enters play exerted. \Who's There?\ {E}, 2 {I} — Look at the top 3 cards of your deck. You may reveal a character, item, or location card with cost 6 or less and play it for free. Put the rest on the bottom of your deck in any order. Put this card into your inkwell facedown and exerted.

export default class ClosetDoorPortal extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '170_ATV',
            internalName: 'closet door portal',
        };
    }
}
