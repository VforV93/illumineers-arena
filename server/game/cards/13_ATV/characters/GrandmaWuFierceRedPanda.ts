import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Temporary Shift> 4 {I} (You may pay 4 {I} to play this on top of one of your characters named Grandma Wu. At the end of your turn, remove all damage from this character and return only this card to your hand.) \Intimidating Charge\ Whenever this character challenges another character, you gain 2 lore and each opponent loses 2 lore.

export default class GrandmaWuFierceRedPanda extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '120_ATV',
            internalName: 'grandma wu_fierce red panda',
        };
    }
}
