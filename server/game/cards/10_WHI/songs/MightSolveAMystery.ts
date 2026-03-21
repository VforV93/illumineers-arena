import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { TargetMode } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MightSolveAMystery extends SongCard {
    protected override getImplementationId() {
        return {
            id: '163_WHI',
            internalName: 'might solve a mystery',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 4 cards of your deck. You may reveal up to 1 character card and up to 1 item card and put them into your hand. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 2,
                searchCount: 4,
                cardCondition: (card, context) => {
                    // Allow up to 1 character and up to 1 item
                    return card.isCharacter() || card.isItem();
                },
                multiSelectCondition: (card, currentlySelectedCards) => {
                    const selectedCharacters = currentlySelectedCards.filter((c: any) => c.isCharacter()).length;
                    const selectedItems = currentlySelectedCards.filter((c: any) => c.isItem()).length;
                    if (card.isCharacter() && selectedCharacters >= 1) {
                        return false;
                    }
                    if (card.isItem() && selectedItems >= 1) {
                        return false;
                    }
                    return true;
                },
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
                orderRemainingCards: true,
            })
        });
    }
}
