import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 5 or more can to sing this song for free.) Each player discards their hand and draws 7 cards.
// flavor_text: Shining, shimmering, splendid. . .

export default class AWholeNewWorld extends SongCard {
    protected override getImplementationId () {
        return {
            id: '195_TFC',
            internalName: 'a whole new world',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each player discards their hand and draws 7 cards.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.discardEntireHand((context) => ({ target: context.player })),
                AbilityHelper.immediateEffects.discardEntireHand((context) => ({ target: context.player.opponent })),
            ]),
            then: {
                title: 'Each player draws 7 cards.',
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.draw((context) => ({ target: context.player, amount: 7 })),
                    AbilityHelper.immediateEffects.draw((context) => ({ target: context.player.opponent, amount: 7 })),
                ]),
            },
        });
    }
}
