import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, PhaseName } from '../../../core/Constants';

export default class JafarRoyalVizier extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '184_ROF',
            internalName: 'jafar_royal vizier',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addConstantAbility({
            title: '[I DON\'T TRUST HIM, SIRE] During your turn, this character gains Evasive.',
            condition: (context) => context.game.currentPhase === PhaseName.Action && context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}