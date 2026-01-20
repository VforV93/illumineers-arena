import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SisuEmboldenedWarrior extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '124_URS',
            internalName: 'sisu_emboldened warrior',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SURGE OF POWER] This character gets +1<STRENGTH> for each card in opponents\' hands.',
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((target) => ({
                strength: target.controller.opponent.hand.length,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            }))
        });
    }
}

