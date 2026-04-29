import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 1 or more can to sing this song for free.) Look at the top 3 cards of your deck. Put them back on the top of your deck in any order.
// flavor_text: When will my reflection show Who I am inside?

export default class Reflection extends SongCard {
    protected override getImplementationId () {
        return {
            id: '65_TFC',
            internalName: 'reflection',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 3 cards of your deck. Put them back on the top of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.displayCardsForOrdering((context) => ({
                source: context.source.title,
                orderCount: 3,
                orderedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                reverseOrderedCardsImmediateEffectTargets: true,
            })),
        });
    }
}
