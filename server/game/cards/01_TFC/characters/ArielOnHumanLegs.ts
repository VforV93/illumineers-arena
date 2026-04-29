import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: VOICELESS This character can't to sing songs.
// flavor_text: ...

export default class ArielOnHumanLegs extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_TFC',
            internalName: 'ariel_on human legs',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[VOICELESS] This character can\'t <EXERT> to sing songs.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Sing }),
        });
    }
}
