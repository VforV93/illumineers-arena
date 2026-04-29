import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: “It's bigger! It's badder! Ladies and gentlemen, it's too much for Mr. Incredible!” —Syndrome

export default class OmnidroidV8 extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '173_WIL',
            internalName: 'omnidroid_v.8',
        };
    }
}
