import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MulanInjuredSoldier extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '116_URS',
            internalName: 'mulan_injured soldier'
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: false,
            entersDamageAmount: 2
        });
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[BATTLE WOUND]', text: 'This character enters play with 2 damage.' });
    }
}