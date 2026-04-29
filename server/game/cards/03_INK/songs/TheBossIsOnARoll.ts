import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { GainLoreType, TargetMode } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to play this song for free.) Look at the top 5 cards of your deck. Put any number of them on the top or the bottom of your deck in any order. Gain 1 lore.
// flavor_text: Go ahead! Make your choice!

export default class TheBossIsOnARoll extends SongCard {
    protected override getImplementationId () {
        return {
            id: '63_INK',
            internalName: 'the boss is on a roll',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 5 cards of your deck. Put any number of them on the top or the bottom of your deck in any order. Gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.deckSearch({
                    targetMode: TargetMode.UpTo,
                    canChooseFewer: true,
                    revealSelected: false,
                    searchCount: 5,
                    selectCount: 5,
                    orderRemainingCards: true,
                    selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                    remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                }),
                AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 1,
                    type: GainLoreType.Other,
                }),
            ]),
        });
    }
}
