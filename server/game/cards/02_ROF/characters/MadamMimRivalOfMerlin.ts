import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Madam Mim.) GRUESOME AND GRIM — Play a character with cost 4 or less for free. They gain Rush. At the end of the turn, banish them. (They can challenge the turn they're played.)

export default class MadamMimRivalOfMerlin extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '48_ROF',
            internalName: 'madam mim_rival of merlin',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[GRUESOME AND GRIM] — Play a character with cost 4 or less for free. They gain Rush. At the end of the turn, banish them.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Hand,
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
                    AbilityHelper.immediateEffects.delayedCardEffect({
                        title: 'At the end of the turn, banish them.',
                        when: {
                            onRoundEnded: (_event, effectContext) =>
                                effectContext.game.actionPhaseActivePlayer === effectContext.source.controller,
                        },
                        immediateEffect: AbilityHelper.immediateEffects.defeat((ctx) => ({
                            target: ctx.ongoingEffect?.target,
                        })),
                    }),
                ]),
            },
        });
    }
}
