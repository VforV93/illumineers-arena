import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BaymaxLowBattery extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '87_ARI',
            internalName: 'baymax_low battery',
        };
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[SHHHHH]',
            text: 'This character enters play exerted.',
        });
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: true
        });
    }
}
