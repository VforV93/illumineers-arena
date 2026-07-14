import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Advanced Mimicry\ You can shift any character on top of this character. (This includes all Shift variants.)
// flavor_text: "Listen up. I've got a <special> job for you." —John Silver

export default class MorphLittleImitator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '57_ATV',
            internalName: 'morph_little imitator',
        };
    }
}
