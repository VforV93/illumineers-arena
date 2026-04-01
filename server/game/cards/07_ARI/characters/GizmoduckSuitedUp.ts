import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GizmoduckSuitedUp extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '105_ARI',
            internalName: 'gizmoduck_suited up',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BLATHERING BLATHERSKITE] This character can challenge ready damaged characters.',
            ongoingEffect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(
                (card) => card.isCharacter() && card.damage > 0
            )
        });
    }
}
