import { CharacterCard } from '../../../core/card/CharacterCard';

// TODO: novel - deck construction rule, not an in-game effect
// rules_text: WHERE DID THEY ALL COME FROM? You may have up to 99 copies of Dalmatian Puppy – Tail Wagger in your deck.
// flavor_text: First they steal your heart. Then they steal your chair.

export default class DalmatianPuppyTailWagger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '4a_INK',
            internalName: 'dalmatian puppy_tail wagger',
        };
    }
}
