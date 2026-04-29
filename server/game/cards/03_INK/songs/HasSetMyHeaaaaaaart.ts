import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to play this song for free.) Banish chosen item.
// flavor_text: He's not real smart And yet, he's touched my little cowhide heart

export default class HasSetMyHeaaaaaaart extends SongCard {
    protected override getImplementationId () {
        return {
            id: '94_INK',
            internalName: 'has set my heaaaaaaart . . .',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Banish chosen item.',
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
