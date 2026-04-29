import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FaZhouHonorableWarrior extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '110_WSP',
            internalName: 'fa zhou_honorable warrior'
        };
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.configureEntersWithDamage('[BATTLE WOUND]', 2);
    }
}
