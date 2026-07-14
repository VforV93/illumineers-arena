import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Take My Hand\ When you play this character, you pay 2 {I} less for the next character named Ellie Fredricksen you play this turn.
// flavor_text: “You know, Ellie, I think we're going to be together forever.”

export default class CarlFredricksenLovingHusband extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '74_ATV',
            internalName: 'carl fredricksen_loving husband',
        };
    }
}
