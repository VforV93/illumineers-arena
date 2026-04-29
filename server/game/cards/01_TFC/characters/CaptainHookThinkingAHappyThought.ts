import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Captain Hook.) Challenger +3 (While challenging, this character gets +3.) STOLEN DUST Characters with cost 3 or less can't challenge this character.

export default class CaptainHookThinkingAHappyThought extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '175_TFC',
            internalName: 'captain hook_thinking a happy thought',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STOLEN DUST] Characters with cost 3 or less can\'t challenge this character.',
            targetController: RelativePlayer.Opponent,
            matchTarget: (card) => card.isCharacter() && card.hasCost() && card.cost <= 3,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
        });
    }
}
