import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to sing this song for free.) Return a character card from your discard to your hand.
// flavor_text: What would I give If I could live out of these waters?

export default class PartOfYourWorld extends SongCard {
    protected override getImplementationId () {
        return {
            id: '30_TFC',
            internalName: 'part of your world',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return a character card from your discard to your hand.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
