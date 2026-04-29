import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to sing this song for free.) Draw 2 cards.
// flavor_text: The cards, the cards the cards will tell...

export default class FriendsOnTheOtherSide extends SongCard {
    protected override getImplementationId () {
        return {
            id: '64_TFC',
            internalName: 'friends on the other side',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Draw 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
        });
    }
}
