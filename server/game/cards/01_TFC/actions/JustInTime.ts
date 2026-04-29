import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: You may play a character with cost 5 or less for free.
// flavor_text: The best heroes always arrive at the perfect moment—whether they know it or not.

export default class JustInTime extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '29_TFC',
            internalName: 'just in time',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'You may play a character with cost 5 or less for free.',
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                cardCondition: (card) => card.hasCost() && card.cost <= 5,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                }),
            },
        });
    }
}
