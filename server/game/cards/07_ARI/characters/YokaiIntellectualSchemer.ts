import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, PlayType, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: INNOVATE You pay 1 less to play characters using their Shift ability.
// flavor_text: In the hands of a lesser person, this much power would be irresponsible.

export default class YokaiIntellectualSchemer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '97_ARI',
            internalName: 'yokai_intellectual schemer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[INNOVATE] You pay 1 <INK_COST> less to play characters using their Shift ability.',
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Character,
                match: (card, adjusterSource) => card.controller === adjusterSource.controller,
                attachTargetCondition: (_attachTarget, _adjusterSource, context) => context.playType === PlayType.PlayFromHandShift,
                amount: 1
            })
        });
    }
}
