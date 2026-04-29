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
        this.configureEntersExerted('[SHHHHH]');
    }
}
