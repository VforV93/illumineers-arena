import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { TargetMode } from '../../../core/Constants';

export default class DigALittleDeeper extends SongCard {
    protected override getImplementationId () {
        return {
            id: '166_FAB',
            internalName: 'dig a little deeper',
        };
    }

    public override setupCardAbilities () {
        this.setActionAbility({
            title: 'Look at the top 7 cards of your deck. Put 2 into your hand and the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch(
                {
                    targetMode: TargetMode.UpTo,
                    canChooseFewer: false,
                    revealSelected: false,
                    selectCount: 2,
                    searchCount: 8,
                    selectedCardsImmediateEffect: AbilityHelper.immediateEffects.drawSpecificCard()
                }
            )
        });
    }
}