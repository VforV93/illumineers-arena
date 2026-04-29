import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 6 or more can to sing this song for free.) Return up to 2 item cards from your discard into your hand.
// flavor_text: How many wonders can one cavern hold?

export default class TreasuresUntold extends SongCard {
    protected override getImplementationId () {
        return {
            id: '165_URS',
            internalName: 'treasures untold',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return up to 2 item cards from your discard into your hand.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
