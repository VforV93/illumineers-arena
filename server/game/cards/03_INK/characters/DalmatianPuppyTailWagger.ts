import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHERE DID THEY ALL COME FROM? You may have up to 99 copies of Dalmatian Puppy – Tail Wagger in your deck.
// flavor_text: First they steal your heart. Then they steal your chair.

export default class DalmatianPuppyTailWagger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '4a_INK',
            internalName: 'dalmatian puppy_tail wagger',
        };
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[WHERE DID THEY ALL COME FROM?]', text: 'You may have up to 99 copies of Dalmatian Puppy – Tail Wagger in your deck.' });
    }
}
