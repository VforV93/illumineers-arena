import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 4 or more can to play this song for free.) Deal 5 damage to chosen character or location.
// flavor_text: He hurled his thunderbolt—He zapped Locked those suckers in a vault—They're trapped And on his own stopped chaos in its tracks

export default class AndThenAlongCameZeus extends SongCard {
    protected override getImplementationId () {
        return {
            id: '195_INK',
            internalName: 'and then along came zeus',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal 5 damage to chosen character or location.',
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 5 }),
            },
        });
    }
}
