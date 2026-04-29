import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: (A character with cost 3 or more can {E} to sing this song for free.) If an opponent has more characters in play than you, you may play a character with cost 4 or less for free.

export default class WhenYouNeedHelpJustCall extends SongCard {
    protected override getImplementationId () {
        return {
            id: '32_WIL',
            internalName: 'when you need help, just call',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'If an opponent has more characters in play than you, you may play a character with cost 4 or less for free.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.player.opponent.getPlayCharacters().length > context.player.getPlayCharacters().length,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Play a character with cost 4 or less for free?',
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
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
