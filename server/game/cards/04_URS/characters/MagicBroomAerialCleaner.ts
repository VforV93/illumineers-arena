import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WINGED FOR A DAY During your turn, this character gains Evasive. (They can challenge characters with Evasive.)
// flavor_text: It spends its days keeping the treasured glimmers in the Hall of Lorcana sparkling clean.

export default class MagicBroomAerialCleaner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '185_URS',
            internalName: 'magic broom_aerial cleaner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[WINGED FOR A DAY] During your turn, this character gains Evasive.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
