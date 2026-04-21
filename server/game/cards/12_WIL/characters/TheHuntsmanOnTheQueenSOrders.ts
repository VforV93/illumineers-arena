import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Ward> (Opponents can't choose this character except to challenge.)
// flavor_text: “Even you wouldn't be fool enough to disobey my orders a second time.” —The Queen

export default class TheHuntsmanOnTheQueenSOrders extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '94_WIL',
            internalName: 'the huntsman_on the queen\'s orders',
        };
    }
}
