import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

export default class RetroEvolutionDevice extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '100_WSP',
            internalName: 'retro evolution device',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[TURN INTO DINOSAUR] <EXERT>, 1 <INK_COST>, Banish chosen character of yours — Play a character with cost up to 2 more than the banished character for free.',
            cannotTargetFirst: true,
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
                AbilityHelper.costs.defeat({ cardTypeFilter: CardType.Character, controller: RelativePlayer.Self })
            ],
            targetResolver: {
                zoneFilter: ZoneName.Hand,
                cardCondition: (card, context) => {
                    const banished = context.targets?.cost;
                    const maxCost = (banished?.cost ?? 0) + 2;
                    return card.hasCost() && card.cost <= maxCost;
                },
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: {
                        costAdjustType: CostAdjustType.Free
                    }
                })
            }
        });
    }
}
