import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ArthurDeterminedSquire extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '168_JAF',
            internalName: 'arthur_determined squire',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NO MORE BOOKS] Skip your turn\'s Draw step.',
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot(AbilityRestriction.SkipDrawStep),
        });
    }
}
