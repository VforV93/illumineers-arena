import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "I've already checked the whole jungle. He's got to be around here somewhere!"

export default class PeterPanSearchingFarAndWide extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '81_WIL',
            internalName: 'peter pan_searching far and wide',
        };
    }
}
