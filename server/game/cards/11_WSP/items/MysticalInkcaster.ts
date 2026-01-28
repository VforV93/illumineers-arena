import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MysticalInkcaster extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '66_WSP',
            internalName: 'mystical inkcaster'
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SPECIAL SUMMONS] <EXERT>, 3 <INK_COST> — Play a character with cost 5 or less for free. They gain Rush. At the end of your turn, banish them.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(3)],
            targetResolver: {
                zoneFilter: ZoneName.Hand,
                cardTypeFilter: CardType.Character,
                cardCondition: (card) => card.hasCost() && card.cost <= 5,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.playCardFromHand({
                        playAsType: CardType.Character,
                        adjustCost: {
                            costAdjustType: CostAdjustType.Free
                        }
                    }),
                    AbilityHelper.immediateEffects.simultaneous([
                        AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Rush })
                        }),
                        AbilityHelper.immediateEffects.delayedCardEffect((_context) => ({
                            title: 'At the end of your turn, banish that character.',
                            when: {
                                onRoundEnded: (_event, effectContext) =>
                                    effectContext.game.actionPhaseActivePlayer === effectContext.source.owner
                            },
                            immediateEffect: AbilityHelper.immediateEffects.defeat()
                        }))
                    ])
                ])
            }
        });
    }
}
