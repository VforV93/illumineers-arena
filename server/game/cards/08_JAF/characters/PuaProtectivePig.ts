import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PuaProtectivePig extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '19_JAF',
            internalName: 'pua_protective pig'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[FREE FRUIT] When this character is banished, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
