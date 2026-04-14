import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Royal Command\ Whenever this character quests, if you played another character this turn, chosen character gains <Rush> this turn. (They can challenge the turn they're played.)
// flavor_text: Hours of walking in the heat had not improved her rosy disposition.

export default class QueenOfHeartsImpatientTraveler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '122_WIL',
            internalName: 'queen of hearts_impatient traveler',
        };
    }
}
