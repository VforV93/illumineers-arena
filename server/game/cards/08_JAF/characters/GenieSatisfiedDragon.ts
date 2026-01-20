import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, PhaseName } from '../../../core/Constants';

export default class GenieSatisfiedDragon extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '189_JAF',
            internalName: 'genie_satisfied dragon',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addConstantAbility({
            title: '[BUG CATCHER] During your turn, this character gains Evasive.',
            condition: (context) => context.game.currentPhase === PhaseName.Action && context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}