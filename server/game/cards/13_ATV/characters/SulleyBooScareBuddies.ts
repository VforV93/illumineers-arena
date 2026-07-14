import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Combo Shift> 4 {I} (You may pay 4 {I} to play this on top of one of your characters named Sulley, one named Boo, or one of each.) \The Power of Friendship\ When this character is banished, if any of the cards that were under them are character cards, you may play those characters from your discard for free.

export default class SulleyBooScareBuddies extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '29_ATV',
            internalName: 'sulley & boo_scare buddies',
        };
    }
}
