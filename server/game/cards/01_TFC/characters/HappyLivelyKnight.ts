import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, PhaseName } from '../../../core/Constants';

export default class HappyLivelyKnight extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_SSK',
            internalName: 'happy_lively knight',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addConstantAbility({
            title: '[BURST OF SPEED] During your turn, this character gains Evasive.',
            condition: (context) => context.game.currentPhase === PhaseName.Action && context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}