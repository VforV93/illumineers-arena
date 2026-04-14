import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \You're Out of Fashion\ Whenever this character quests, if you played another character this turn, you may banish chosen damaged character.
// flavor_text: "Can I help you? Not with <your> sense of style, darling."

export default class CruellaDeVilJudgmentalTraveler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '92_WIL',
            internalName: 'cruella de vil_judgmental traveler',
        };
    }
}
