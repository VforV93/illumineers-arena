import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Familiar Ground\ Whenever this character quests, if you played another character this turn, chosen opposing character can't challenge and must quest during their next turn if able.
// flavor_text: "Isn't it wonderful? See if there's anything that catches your eye."

export default class ArielCuriousTraveler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '18_WIL',
            internalName: 'ariel_curious traveler',
        };
    }
}
