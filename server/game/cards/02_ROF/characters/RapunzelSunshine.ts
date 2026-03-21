import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MAGIC HAIR <EXERT> — Remove up to 2 damage from chosen character.
export default class RapunzelSunshine extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '20_ROF',
            internalName: 'rapunzel_sunshine',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[MAGIC HAIR] <EXERT> — Remove up to 2 damage from chosen character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 2,
                canDistributeLess: true,
                canChooseNoTargets: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
                isRemoving: true,
            }),
        });
    }
}
