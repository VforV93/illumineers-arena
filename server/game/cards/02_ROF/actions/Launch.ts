import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish chosen item of yours to deal 5 damage to chosen character.
// flavor_text: Ready... aim... coconut?

export default class Launch extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '164_ROF',
            internalName: 'launch',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen item of yours to deal 5 damage to chosen character.',
            cost: AbilityHelper.costs.defeat({ cardTypeFilter: CardType.Item, zoneFilter: ZoneName.Item, controller: RelativePlayer.Self }),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 5 }),
            },
        });
    }
}
