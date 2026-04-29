import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 5 or more can to play this song for free.) Each player puts the top 3 cards of their deck into their inkwell facedown and exerted.
// flavor_text: You got some power in your corner now

export default class FriendLikeMe extends SongCard {
    protected override getImplementationId () {
        return {
            id: '160_INK',
            internalName: 'friend like me',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each player puts the top 3 cards of their deck into their inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.getTopCardOfDeck() })),
                AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.getTopCardOfDeck() })),
                AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.getTopCardOfDeck() })),
                AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.opponent.getTopCardOfDeck() })),
                AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.opponent.getTopCardOfDeck() })),
                AbilityHelper.immediateEffects.inkCard((ctx) => ({ target: ctx.player.opponent.getTopCardOfDeck() })),
            ]),
        });
    }
}
