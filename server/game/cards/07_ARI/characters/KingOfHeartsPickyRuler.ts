import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KingOfHeartsPickyRuler extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '111_ARI',
            internalName: 'king of hearts_picky ruler',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OBJECTIONABLE STATE] Damaged characters can\'t challenge your characters.',
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
                restrictedActionCondition: (context) => context.source.isCharacter() && context.source.damage > 0
            })
        });
    }
}
