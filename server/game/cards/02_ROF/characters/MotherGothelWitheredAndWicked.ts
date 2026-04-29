import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHAT HAVE YOU DONE?! This character enters play with 3 damage.
// flavor_text: Her feelings are written all over her face.

export default class MotherGothelWitheredAndWicked extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '116_ROF',
            internalName: 'mother gothel_withered and wicked',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, entersDamageAmount: 3 });
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[WHAT HAVE YOU DONE?!]',
            text: 'This character enters play with 3 damage.',
        });
    }
}
