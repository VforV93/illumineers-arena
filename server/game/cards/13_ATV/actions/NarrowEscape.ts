import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, TargetMode, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return up to 2 chosen characters, items, or locations with cost 2 or less each to their player's hand.

export default class NarrowEscape extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '69_ATV',
            internalName: 'narrow escape',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return up to 2 chosen characters, items, or locations with cost 2 or less each to their player\'s hand.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
