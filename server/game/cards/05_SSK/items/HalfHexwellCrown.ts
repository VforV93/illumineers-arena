// rules_text: AN UNEXPECTED FIND <EXERT>, 2 — Draw a card. A PERILOUS POWER <EXERT>, 2 , Discard a card — Exert chosen character.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class HalfHexwellCrown extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '65_SSK',
            internalName: 'half hexwell crown',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[AN UNEXPECTED FIND] <EXERT>, 2 <INK_COST> — Draw a card.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2)
            ],
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 })
        });

        registrar.addActionAbility({
            title: '[A PERILOUS POWER] <EXERT>, 2 <INK_COST>, Discard a card — Exert chosen character.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.discardCardFromOwnHand()
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            }
        });
    }
}
