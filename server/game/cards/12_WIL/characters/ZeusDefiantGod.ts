import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Immortal Wound\ This character enters play with 4 damage.
// flavor_text: "I am the ruler of Olympus! I refuse to be defeated by a bunch of <flowers>!"

export default class ZeusDefiantGod extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '109_WIL',
            internalName: 'zeus_defiant god',
        };
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.configureEntersWithDamage('[Immortal Wound]', 4);
    }
}
