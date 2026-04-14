import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Take a Good Look\ When you play this character, chosen opponent reveals their hand and discards an action card of your choice. \Comin' Up Fast\ Once during your turn, whenever you play an action, you may ready this character.

export default class LennyToyBinoculars extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '79_WIL',
            internalName: 'lenny_toy binoculars',
        };
    }
}
