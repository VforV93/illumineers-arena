import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "Crikey! I've seen fellas who are twice the size with half the heart as that wee dodger!" —Monterey Jack

export default class ZipperTinyHelper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '148_WIL',
            internalName: 'zipper_tiny helper',
        };
    }
}
