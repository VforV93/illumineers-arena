import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Hang On!\ When you play this character, choose one of the following. If you have another Toy character in play, choose both instead: • You may return a character card with cost 2 or less from your discard to your hand. • You may play a character with cost 2 or less for free.

export default class WoodyHelpingAFriend extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_ATV',
            internalName: 'woody_helping a friend',
        };
    }
}
