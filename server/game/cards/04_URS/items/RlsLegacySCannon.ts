import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: BA-BOOM! , 2 , Discard a card — Deal 2 damage to chosen character or location.
// flavor_text: So help me, l'll use the ship's cannons to blast ya all to kingdom come! —John Silver

export default class RlsLegacySCannon extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '202_URS',
            internalName: 'rls legacy\'s cannon',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[BA-BOOM!] <EXERT>, 2 <INK_COST>, Discard a card — Deal 2 damage to chosen character or location.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.discardCardFromOwnHand(),
            ],
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            }),
        });
    }
}
