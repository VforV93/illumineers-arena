import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return chosen character, item, or location with cost 2 or less to their player's hand.
export default class PoorUnfortunateSouls extends SongCard {
    protected override getImplementationId() {
        return {
            id: '60_URS',
            internalName: 'poor unfortunate souls',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return chosen character, item, or location with cost 2 or less to their player\'s hand.',
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Item, CardType.Location],
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
