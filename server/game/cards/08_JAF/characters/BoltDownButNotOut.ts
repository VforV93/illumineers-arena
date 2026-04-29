import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BoltDownButNotOut extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '29_JAF',
            internalName: 'bolt_down but not out'
        };
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.configureEntersExerted('[NONE OF YOUR POWERS ARE WORKING]');
    }
}
