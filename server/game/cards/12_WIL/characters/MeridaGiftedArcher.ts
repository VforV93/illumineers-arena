import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Merida.) \Fierce Protection\ While this character is exerted, whenever an opposing character challenges, you may deal 1 damage to the challenging character.

export default class MeridaGiftedArcher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '89_WIL',
            internalName: 'merida_gifted archer',
        };
    }
}
