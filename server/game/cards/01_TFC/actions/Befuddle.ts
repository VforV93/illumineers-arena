import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return chosen character or item with cost 2 or less to their player's hand.
// flavor_text: Never be afraid to have your mind boggled now and then.

export default class Befuddle extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '62_TFC',
            internalName: 'befuddle',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return chosen character or item with cost 2 or less to their player\'s hand.',
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Item],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
