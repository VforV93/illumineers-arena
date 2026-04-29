import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to sing this song for free.) Deal 2 damage to chosen character. Draw a card.
// flavor_text: The cold never bothered me anyway

export default class LetTheStormRageOn extends SongCard {
    protected override getImplementationId () {
        return {
            id: '199_ROF',
            internalName: 'let the storm rage on',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen character. Draw a card.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
            then: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            },
        });
    }
}
