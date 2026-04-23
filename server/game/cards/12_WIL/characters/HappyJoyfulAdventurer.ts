import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "This vine looks mighty peculiar! You fellas think it'd be okay to touch it?"

export default class HappyJoyfulAdventurer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '43_WIL',
            internalName: 'happy_joyful adventurer',
        };
    }
}
