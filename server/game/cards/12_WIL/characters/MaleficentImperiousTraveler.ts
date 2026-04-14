import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Heed My Words\ Whenever this character quests, if you played another character this turn, you may exert chosen opposing character.
// flavor_text: “Bind this glimmer, fiendish flowers!"

export default class MaleficentImperiousTraveler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_WIL',
            internalName: 'maleficent_imperious traveler',
        };
    }
}
