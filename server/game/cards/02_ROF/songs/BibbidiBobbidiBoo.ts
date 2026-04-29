import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to sing this song for free.) Return chosen character of yours to your hand to play a character with the same cost or less for free.
// flavor_text: It'll do magic, believe it or not

export default class BibbidiBobbidiBoo extends SongCard {
    protected override getImplementationId () {
        return {
            id: '96_ROF',
            internalName: 'bibbidi bobbidi boo',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return chosen character of yours to your hand to play a character with the same cost or less for free.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            then: (context) => ({
                title: 'Play a character with the same cost or less for free.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    zoneFilter: ZoneName.Hand,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => {
                        const returnedCard = context.target;
                        const returnedCost = returnedCard.hasCost() ? returnedCard.cost : 0;
                        return card.hasCost() && card.cost <= returnedCost;
                    },
                    immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                        playAsType: CardType.Character,
                        adjustCost: { costAdjustType: CostAdjustType.Free },
                    }),
                }),
            }),
        });
    }
}
