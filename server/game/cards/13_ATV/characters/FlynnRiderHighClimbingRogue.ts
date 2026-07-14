import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \We Can Work This Out\ Whenever an opponent chooses this character for an action or ability, they choose and discard a card.

export default class FlynnRiderHighClimbingRogue extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '189_ATV',
            internalName: 'flynn rider_high-climbing rogue',
        };
    }
}
