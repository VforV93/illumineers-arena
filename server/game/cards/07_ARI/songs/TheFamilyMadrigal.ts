import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: (A character with cost 5 or more can to sing this song for free.) Look at the top 5 cards of your deck. You may reveal up to 1 Madrigal character card and up to 1 song card and put them into your hand. Put the rest on the top of your deck in any order.

export default class TheFamilyMadrigal extends SongCard {
    protected override getImplementationId () {
        return {
            id: '40_ARI',
            internalName: 'the family madrigal',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 5 cards of your deck. You may reveal up to 1 Madrigal character card and up to 1 song card and put them into your hand. Put the rest on the top of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                searchCount: 5,
                selectCount: 2,
                activePromptTitle: 'Select up to 1 Madrigal character and up to 1 song',
                cardCondition: (card) =>
                    (card.isCharacter() && card.hasSomeSubtype(Subtype.Madrigal)) || card.isSong(),
                multiSelectCondition: (card, alreadySelected) => {
                    const madrigalSelected = alreadySelected.some((c) => c.isCharacter() && c.hasSomeSubtype(Subtype.Madrigal));
                    const songSelected = alreadySelected.some((c) => c.isSong());

                    if (card.isCharacter() && card.hasSomeSubtype(Subtype.Madrigal)) {
                        return !madrigalSelected;
                    }

                    if (card.isSong()) {
                        return !songSelected;
                    }

                    return false;
                },
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                orderRemainingCards: true,
            })
        });
    }
}
