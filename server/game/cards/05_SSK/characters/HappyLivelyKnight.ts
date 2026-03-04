// rules_text: BURST OF SPEED During your turn, this character gains Evasive.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HappyLivelyKnight extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '191_SSK',
            internalName: 'happy_lively knight',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BURST OF SPEED] During your turn, this character gains Evasive.',
            condition: (context) => context.game.actionPhaseActivePlayer === context.source.owner,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
        });
    }
}
