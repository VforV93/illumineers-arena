import { CharacterCard } from '../../../core/card/CharacterCard';

// TODO: novel - requires shift targeting override to accept any name
// rules_text: MIMICRY You may play any character with Shift on this character as if this character had any name.
// flavor_text: You jiggle-headed blob of mischief! —John Silver

export default class MorphSpaceGoo extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '81_INK',
            internalName: 'morph_space goo',
        };
    }
}
