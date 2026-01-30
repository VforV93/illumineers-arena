import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { AbilityRestriction } from '../../../core/Constants';

export default class ChiefPowhatanProtectiveLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '11_WSP',
            internalName: 'chief powhatan_protective leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STANDS HIS GROUND] This character can\'t challenge.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
        });
    }
}
