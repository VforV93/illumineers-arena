import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, PhaseName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MrSmeeSteadfastMate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '175_AZS',
            internalName: 'mr. smee_steadfast mate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[GOOD CATCH] During your turn, this character gains Evasive.',
            condition: (context) => context.game.currentPhase === PhaseName.Action && context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}