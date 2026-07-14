import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Aladdin or Genie.) \Sleight of Hand\ When you play this character, you may put any number of cards from your hand on the bottom of your deck in any order. If you do, draw that number of cards plus 1.

export default class AladdinGenieMischievousPals extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '59_ATV',
            internalName: 'aladdin & genie_mischievous pals',
        };
    }
}
