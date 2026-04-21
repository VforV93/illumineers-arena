import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "I'll clear this ol' vine out, if I have to do it one root at a time."

export default class CopperBigDog extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '116_WIL',
            internalName: 'copper_big dog',
        };
    }
}
