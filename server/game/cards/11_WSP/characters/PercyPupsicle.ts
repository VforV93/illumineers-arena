import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { AbilityRestriction } from '../../../core/Constants';

export default class PercyPupsicle extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '27_WSP',
            internalName: 'percy_pupsicle',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ICE BATH] This character can\'t challenge.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
        });
    }
}