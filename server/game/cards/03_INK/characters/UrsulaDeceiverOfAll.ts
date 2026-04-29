import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: WHAT A DEAL Whenever this character sings a song, you may play that song again from your discard for free. If you do, put that card on the bottom of your deck instead of into your discard.
// flavor_text: I don't want much—just the most powerful lore!
// TODO: novel - sing again from discard; complex replacement effect needed. Not implemented.

export default class UrsulaDeceiverOfAll extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '91_INK',
            internalName: 'ursula_deceiver of all',
        };
    }
}
