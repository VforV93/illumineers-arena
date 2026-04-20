import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Support> (Whenever this character quests, you may add their {S} to another chosen character's {S} this turn.)
// flavor_text: "I'm happy to bring these arepas to the oasis, mi vida. Just think how much more I could help if I had a gift."

export default class AgustinMadrigalExceptionallyKind extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '6_WIL',
            internalName: 'agustin madrigal_exceptionally kind',
        };
    }
}
