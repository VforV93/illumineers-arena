import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Minor Trickery\ When you play this character, you may draw a card from the bottom of your deck. \Age of Inconvenience\ When this character is banished, put this card from your discard on the bottom of your deck.

export default class MerlinEnvisioningTheFuture extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '146_ATV',
            internalName: 'merlin_envisioning the future',
        };
    }
}
