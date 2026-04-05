import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return a character card from your discard to your hand. Then remove up to 2 damage from chosen character.
export default class BrunosReturn extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '26_URS',
            internalName: 'bruno\'s return',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return a character card from your discard to your hand. Then remove up to 2 damage from chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            then: {
                title: 'Remove up to 2 damage from chosen character.',
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 2,
                    maxPerTarget: 2,
                    maxTargets: 1,
                    canChooseNoTargets: true,
                    canDistributeLess: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    isRemoving: true,
                }),
            },
        });
    }
}
