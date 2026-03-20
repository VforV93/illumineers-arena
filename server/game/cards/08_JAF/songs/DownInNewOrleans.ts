import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { TargetMode, WildcardCardType } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DownInNewOrleans extends SongCard {
    protected override getImplementationId () {
        return {
            id: '177_JAF',
            internalName: 'down in new orleans',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 3 cards of your deck. You may reveal a character, item, or location card with cost 6 or less and play it for free. Put the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 3,
                cardCondition: (card) =>
                    (card.isCharacter() || card.isItem() || card.isLocation()) &&
                    card.hasCost() &&
                    card.cost <= 6,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: WildcardCardType.Any,
                    adjustCost: {
                        costAdjustType: CostAdjustType.Free
                    }
                }),
                orderRemainingCards: true,
            })
        });
    }
}
