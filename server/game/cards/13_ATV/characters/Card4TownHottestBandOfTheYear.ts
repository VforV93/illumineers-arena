import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Singer> 5 (This character counts as cost 5 to sing songs.) \Star Performance\ Whenever this character sings a song with <Sing Together>, draw a card.
// flavor_text: "I never met nobody . . . like you."

export default class Card4TownHottestBandOfTheYear extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_ATV',
            internalName: '4*town_hottest band of the year',
        };
    }
}
