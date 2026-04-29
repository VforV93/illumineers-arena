import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: Shift: Discard 2 cards (You may discard 2 cards to play this on top of one of your characters named Flotsam or Jetsam.) (This character counts as being named both Flotsam and Jetsam.)
// NOTE: The 'also_known_as' JSON field handles "counts as Flotsam and Jetsam" for shift targeting.
// NOTE: "Shift: Discard 2 cards" is not yet supported by the keyword regex (which requires a card type specifier).
//       The card is playable for its full ink cost but the Shift option is not available until engine support is added.

export default class FlotsamJetsamEntanglingEels extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '44_URS',
            internalName: 'flotsam & jetsam_entangling eels',
        };
    }
}
