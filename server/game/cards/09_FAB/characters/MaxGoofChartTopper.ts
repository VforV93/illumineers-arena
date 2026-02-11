import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DeckZoneDestination, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MaxGoofChartTopper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '77_FAB',
            internalName: 'max goof_chart topper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[NUMBER ONE HIT] Whenever this character quests, you may play a song card with cost 4 or less from your discard for free, then put it on the bottom of your deck instead of into your discard.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Song,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isSong() && card.hasCost() && card.cost <= 4,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Song,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                    destinationAfterPlay: DeckZoneDestination.DeckBottom  // This is to avoid moving the card to discard and trigger leave from discard watchers/effects.
                })
            }
        });
    }
}
