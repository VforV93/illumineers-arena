import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MulanInjuredSoldier extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '116_URS',
            internalName: 'mulan_injured soldier'
        };
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.configureEntersWithDamage('[BATTLE WOUND]', 2);
    }
}