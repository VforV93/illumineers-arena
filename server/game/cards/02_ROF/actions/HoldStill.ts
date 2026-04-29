import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: Remove up to 4 damage from chosen character.
// flavor_text: This might sting a little.

export default class HoldStill extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '28_ROF',
            internalName: 'hold still',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Remove up to 4 damage from chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 4,
                maxPerTarget: 4,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                zoneFilter: WildcardZoneName.AnyPlay,
                isRemoving: true,
            }),
        });
    }
}
