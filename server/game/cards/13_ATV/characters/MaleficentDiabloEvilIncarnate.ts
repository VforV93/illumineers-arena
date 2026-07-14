import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 5 {I} (You may pay 5 {I} to play this on top of one of your characters named Maleficent or Diablo.) \Fools!\ You may put 5 character cards from your discard on the bottom of your deck in any order to shift this character for free. \Raven's Call\ During your turn, whenever this character exerts, draw a card.

export default class MaleficentDiabloEvilIncarnate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '63_ATV',
            internalName: 'maleficent & diablo_evil incarnate',
        };
    }
}
