import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to sing this song for free.) Play a character with cost 4 or less for free. They gain Rush. At the end of the turn, banish them. (They can challenge the turn they're played.)

export default class GruesomeAndGrim extends SongCard {
    protected override getImplementationId () {
        return {
            id: '62_ROF',
            internalName: 'gruesome and grim',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Play a character with cost 4 or less for free. They gain Rush. At the end of the turn, banish them.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                zoneFilter: ZoneName.Hand,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasCost() && card.cost <= 4,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.playCardFromHand({
                        playAsType: CardType.Character,
                        adjustCost: { costAdjustType: CostAdjustType.Free },
                    }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush }),
                    })),
                    AbilityHelper.immediateEffects.delayedCardEffect(() => ({
                        title: 'At the end of the turn, banish them.',
                        when: {
                            onRoundEnded: (_event, effectContext) =>
                                effectContext.game.actionPhaseActivePlayer === effectContext.source.controller,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.defeat((ctx) => ({
                            target: ctx.ongoingEffect?.target,
                        })),
                    })),
                ]),
            }),
        });
    }
}
