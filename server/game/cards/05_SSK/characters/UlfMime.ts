// rules_text: SILENT PERFORMANCE This character can't <EXERT> to sing songs.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class UlfMime extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '73_SSK',
            internalName: 'ulf_mime',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SILENT PERFORMANCE] This character can\'t exert to sing songs.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Sing }),
        });
    }
}
