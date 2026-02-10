import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MulanChargingAhead extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '141_JAF',
            internalName: 'mulan_charging ahead'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BURST OF SPEED] During your turn, this character gains Evasive.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });

        registrar.addConstantAbility({
            title: '[LONG RANGE] This character can challenge ready characters.',
            ongoingEffect: AbilityHelper.ongoingEffects.canAttackReadyCharacters()
        });
    }
}
