import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 6 {I} (You may pay 6 {I} to play this on top of one of your characters named Belle or Beast.) \Inspiring Dance\ Whenever this character quests, ready all cards in your inkwell. \Appreciative Audience\ 6 {I} — Ready your other characters. They can't quest for the rest of this turn.

export default class BelleBeastCertainAsTheSun extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '132_ATV',
            internalName: 'belle & beast_certain as the sun',
        };
    }
}
