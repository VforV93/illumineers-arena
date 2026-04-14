import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Let's Go Home\ When you play this character, look at the top 4 cards of your deck. You may reveal a Toy character card or a location card named Andy's Room and put it into your hand. Put the rest on the bottom of your deck in any order.

export default class WoodyLeaderOfTheToys extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '21_WIL',
            internalName: 'woody_leader of the toys',
        };
    }
}
