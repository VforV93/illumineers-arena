import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JafarKeeperOfSecrets extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '44_TFC',
            internalName: 'jafar_keeper of secrets',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HIDDEN WONDERS] This character gets +1 <STRENGTH> for each card in your hand.',
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((target) => ({
                strength: target.controller.hand.length,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            }))
        });
    }
}
