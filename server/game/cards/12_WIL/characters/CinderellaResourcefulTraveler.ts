import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \This and That\ Whenever this character quests, if you played another character this turn, you may put the top card of your deck into your inkwell facedown and exerted.
// flavor_text: No matter how difficult the journey, she always takes care of her friends.

export default class CinderellaResourcefulTraveler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '155_WIL',
            internalName: 'cinderella_resourceful traveler',
        };
    }
}
