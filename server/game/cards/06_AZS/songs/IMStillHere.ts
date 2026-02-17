import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to sing this song for free.) Chosen character gains Resist +2 until the start of your next turn. Draw a card. (Damage dealt to them is reduced by 2.)

export default class IMStillHere extends SongCard {
    protected override getImplementationId () {
        return {
            id: '196_AZS',
            internalName: 'i\'m still here',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character gains Resist +2 until the start of your next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            then: {
                title: 'Chosen character gains Resist +2 until the start of your next turn.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                        targetPlayer: context.player,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
                    }))
                })
            }
        });
    }
}
