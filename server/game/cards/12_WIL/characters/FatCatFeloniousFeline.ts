import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Resist> +1 (Damage dealt to this character is reduced by 1.)
// flavor_text: "I'm afraid your information is out of date, my dear rodent. I know what the glyphs are for, and more importantly . . . how to use them."

export default class FatCatFeloniousFeline extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '182_WIL',
            internalName: 'fat cat_felonious feline',
        };
    }
}
