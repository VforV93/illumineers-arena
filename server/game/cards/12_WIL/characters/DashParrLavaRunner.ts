import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Rush> \Record Time\ This character can quest the turn he's played.
export default class DashParrLavaRunner extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '61_WIL',
            internalName: 'dash parr_lava runner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Record Time] This character can quest the turn he\'s played.',
            ongoingEffect: AbilityHelper.ongoingEffects.canQuestWhileFresh(),
        });
    }
}
