import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Return a character card with cost 2 or less from your discard to your hand.
// flavor_text: 'Til I reach the end, and then I'll start again

export default class IWonTGiveIn extends SongCard {
    protected override getImplementationId () {
        return {
            id: '28_AZS',
            internalName: 'i won\'t give in',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return a character card with cost 2 or less from your discard to your hand.',
            targetResolver: {
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
