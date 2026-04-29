import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Deal 2 damage to chosen character or location.
// flavor_text: Bigger than your average boom!

export default class BaBoom extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '196_INK',
            internalName: 'ba-boom!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen character or location.',
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
        });
    }
}
