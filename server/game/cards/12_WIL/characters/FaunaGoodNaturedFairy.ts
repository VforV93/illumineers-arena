import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Support> (Whenever this character quests, you may add their {S} to another chosen character's {S} this turn.)
// flavor_text: "Oh dear, let me help you with that.”

export default class FaunaGoodNaturedFairy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '140_WIL',
            internalName: 'fauna_good-natured fairy',
        };
    }
}
