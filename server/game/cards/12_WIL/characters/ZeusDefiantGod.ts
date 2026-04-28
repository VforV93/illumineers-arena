import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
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

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, entersDamageAmount: 4 });
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[Immortal Wound]', text: 'This character enters play with 4 damage.' });
    }
}
