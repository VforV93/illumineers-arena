import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Wandering Spirit\ Whenever this character quests, if you played another character this turn, return a location card from your discard to your hand.
// flavor_text: “Sometimes the right path is not the easiest one.” —Grandmother Willow

export default class PocahontasSteadfastTraveler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '171_WIL',
            internalName: 'pocahontas_steadfast traveler',
        };
    }
}
