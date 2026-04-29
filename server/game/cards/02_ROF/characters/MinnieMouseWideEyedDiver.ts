import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: Shift 2 (You may pay 2 to play this on top of one of your characters named Minnie Mouse.) Evasive (Only characters with Evasive can challenge this character.) UNDERSEA ADVENTURE Whenever you play a second action in a turn, this character gets +2 this turn.
// TODO: novel - second-action-this-turn counter needed (CardsPlayedThisPhaseWatcher counting actions >= 2 per turn)

export default class MinnieMouseWideEyedDiver extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '114_ROF',
            internalName: 'minnie mouse_wide-eyed diver',
        };
    }
}
