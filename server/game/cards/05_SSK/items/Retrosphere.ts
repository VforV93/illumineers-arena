// rules_text: EXTRACT OF AMETHYST 2 , Banish this item — Return chosen character, item, or location with cost 3 or less to their player's hand.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Retrosphere extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '64_SSK',
            internalName: 'retrosphere',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[EXTRACT OF AMETHYST] 2 <INK_COST>, Banish this item — Return chosen character, item, or location with cost 3 or less to their player\'s hand.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeatSelf()
            ],
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card, context) => card !== context.source && card.hasCost() && card.cost <= 3,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
