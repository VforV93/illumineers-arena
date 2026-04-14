import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Full Quiver\ When you play this character, you may return an action card named Three Arrows from your discard to your hand. \Steady Aim\ Whenever one of your actions deals damage to an opposing character, deal 2 damage to that character.

export default class MeridaFormidableArcher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_WIL',
            internalName: 'merida_formidable archer',
        };
    }
}
