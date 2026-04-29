import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { RelativePlayer, WildcardCardType, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent may choose and discard a card. For each opponent who doesn't, you draw a card.
// flavor_text: How dare you double-cross me! Ursula shouted, lunging at the other glimmer.

export default class UrsulaSTrickery extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '96_URS',
            internalName: 'ursula\'s trickery',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent may choose and discard a card. For each opponent who doesn\'t, you draw a card.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: WildcardCardType.Any,
                zoneFilter: ZoneName.Hand,
                choosingPlayer: RelativePlayer.Opponent,
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
            },
            ifYouDoNot: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw(),
            },
        });
    }
}
