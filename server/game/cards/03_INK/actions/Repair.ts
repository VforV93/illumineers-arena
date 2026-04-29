import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: Remove up to 3 damage from one of your locations or characters.
// flavor_text: I'm thinkin' about opening a shop here. What do you think?

export default class Repair extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '162_INK',
            internalName: 'repair',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Remove up to 3 damage from one of your locations or characters.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 3,
                maxPerTarget: 3,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: RelativePlayer.Self,
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                isRemoving: true,
            }),
        });
    }
}
