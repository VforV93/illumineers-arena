import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Always\ Each opponent plays with the top card of their deck faceup.
// flavor_text: "And I'm sure you filed your paperwork correctly. For once."

export default class RozAlwaysWatching extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '145_ATV',
            internalName: 'roz_always watching',
        };
    }
}
