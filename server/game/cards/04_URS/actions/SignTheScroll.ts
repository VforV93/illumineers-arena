import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType, RelativePlayer, WildcardCardType, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent may choose and discard a card. For each opponent who doesn't, you gain 2 lore.

export default class SignTheScroll extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '30_URS',
            internalName: 'sign the scroll',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent may choose and discard a card. For each opponent who doesn\'t, you gain 2 lore.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: WildcardCardType.Any,
                zoneFilter: ZoneName.Hand,
                choosingPlayer: RelativePlayer.Opponent,
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
            },
            ifYouDoNot: {
                title: 'Gain 2 lore.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
            },
        });
    }
}
