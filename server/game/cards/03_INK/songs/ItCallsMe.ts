import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 1 or more can to play this song for free.) Draw a card. Then, choose up to 3 cards from chosen opponent's discard and shuffle them into their deck.
// flavor_text: I am everything I've learned and more

export default class ItCallsMe extends SongCard {
    protected override getImplementationId () {
        return {
            id: '61_INK',
            internalName: 'it calls me',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Draw a card. Then, choose up to 3 cards from chosen opponent\'s discard and shuffle them into their deck.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.UpTo,
                    numCards: 3,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({ shuffle: true }),
                }),
            ]),
        });
    }
}
