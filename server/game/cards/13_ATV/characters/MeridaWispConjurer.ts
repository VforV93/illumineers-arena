import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Focused Energy\ This character may enter play exerted to draw a card. \Beckon\ During your turn, whenever another character of yours enters play exerted, you may draw a card.

export default class MeridaWispConjurer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '50_ATV',
            internalName: 'merida_wisp conjurer',
        };
    }
}
