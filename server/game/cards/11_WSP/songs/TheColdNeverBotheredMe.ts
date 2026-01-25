import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, TargetMode } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheColdNeverBotheredMe extends SongCard {
    protected override getImplementationId () {
        return {
            id: '130_WSP',
            internalName: 'the cold never bothered me',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 4 cards of your deck. You may reveal a location card and put it into your hand. Put the rest into your discard. You pay 3 less for the next location you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.deckSearch(
                    {
                        targetMode: TargetMode.UpTo,
                        canChooseFewer: true,
                        revealSelected: true,
                        selectCount: 1,
                        searchCount: 4,
                        selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                        remainingCardsImmediateEffect: AbilityHelper.immediateEffects.discardSpecificCard()
                    }
                ),
                AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                    ongoingEffectDescription: 'discount the next location played by',
                    ongoingEffectTargetDescription: 'them',
                    effect: AbilityHelper.ongoingEffects.decreaseCost({
                        cardTypeFilter: CardType.Location,
                        limit: AbilityLimit.perRound(1),
                        amount: 3
                    })
                })
            ])
        });
    }
}