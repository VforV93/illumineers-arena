import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Temporary Shift> 7 {I} (You may pay 7 {I} to play this on top of one of your characters named Ming Lee. At the end of your turn, remove all damage from this character and return only this card to your hand.) \Path of Destruction\ Whenever this character challenges another character, ready her. She can't quest for the rest of this turn.

export default class MingLeeGiantRedPanda extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '129_ATV',
            internalName: 'ming lee_giant red panda',
        };
    }
}
