import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GetToSafety extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '130_WHI',
            internalName: 'get to safety!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Play a location with cost 3 or less from your discard for free. Then, if you have a location named Sleepy Hollow in play, draw a card.',
            targetResolver: {
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Location,
                cardCondition: (card) => card.hasCost() && card.cost <= 3,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Location,
                    adjustCost: {
                        costAdjustType: CostAdjustType.Free
                    }
                }),
            },
            then: (context) => ({
                title: 'Draw a card',
                thenCondition: () => context.player.hasCardInPlayWithTitle('Sleepy Hollow', CardType.Location),
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 })
            })
        });
    }
}
