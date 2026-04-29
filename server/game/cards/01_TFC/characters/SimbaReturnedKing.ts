import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { KeywordName } from '../../../core/Constants';

// rules_text: Challenger +4 (While challenging, this character gets +4.) POUNCE During your turn, this character gains Evasive. (They can challenge characters with Evasive.)
// flavor_text: I'll do whatever it takes to save my kingdom.
// Note: Challenger +4 is handled by the engine via JSON keywords array.

export default class SimbaReturnedKing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '189_TFC',
            internalName: 'simba_returned king',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[POUNCE] During your turn, this character gains Evasive.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive)
        });
    }
}
