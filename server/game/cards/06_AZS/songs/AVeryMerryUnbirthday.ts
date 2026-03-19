import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class AVeryMerryUnbirthday extends SongCard {
    protected override getImplementationId() {
        return {
            id: '60_AZS',
            internalName: 'a very merry unbirthday',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each opponent puts the top 2 cards of their deck into their discard.',
            immediateEffect: AbilityHelper.immediateEffects.discardFromDeck((context) => ({
                amount: 2,
                target: context.player.opponent,
            })),
        });
    }
}
