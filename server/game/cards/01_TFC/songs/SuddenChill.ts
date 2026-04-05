import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent chooses and discards a card.
export default class SuddenChill extends SongCard {
    protected override getImplementationId() {
        return {
            id: '98_TFC',
            internalName: 'sudden chill',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each opponent chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1,
            })),
        });
    }
}
