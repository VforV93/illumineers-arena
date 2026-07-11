import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: <Sing Together> 5 (Any number of your or your teammates' characters with total cost 5 or more may {E} to sing this song for free.) Play a character with cost 4 or less for free.

export default class NobodyLikeU extends SongCard {
    protected override getImplementationId () {
        return {
            id: '35_ATV',
            internalName: 'nobody like u',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Play a character with cost 4 or less for free.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasCost() && card.cost <= 4,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                }),
            }),
        });
    }
}
