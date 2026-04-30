import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 5 or more can to sing this song for free.) Return chosen character to their player's hand, then that player discards a card at random.
// flavor_text: Your fate is sealed when your prophecy is read!

export default class WeDonTTalkAboutBruno extends SongCard {
    protected override getImplementationId () {
        return {
            id: '97_URS',
            internalName: 'we don\'t talk about bruno',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return chosen character to their player\'s hand, then that player discards a card at random.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            then: (context) => ({
                title: 'That player discards a card at random.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: (context.target as any)?.owner ?? ctx.player.opponent,
                    amount: 1,
                    random: true,
                })),
            }),
        });
    }
}
