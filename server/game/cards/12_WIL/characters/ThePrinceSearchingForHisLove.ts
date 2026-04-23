import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: “Forest deep and highest mountain are nothing to a true heart. I hear my love's voice in every bird's song and see her beauty in the golden light.”

export default class ThePrinceSearchingForHisLove extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '23_WIL',
            internalName: 'the prince_searching for his love',
        };
    }
}
