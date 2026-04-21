import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Singer> 4 (This character counts as cost 4 to sing songs.)
// flavor_text: "When the vine was loomin' large And had us all feelin' down Ol' Martin stood up, took charge And now we're Illuminary bound"

export default class AlanADaleLoyalBard extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '7_WIL',
            internalName: 'alan-a-dale_loyal bard',
        };
    }
}
