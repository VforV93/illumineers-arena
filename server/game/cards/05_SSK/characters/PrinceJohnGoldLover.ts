import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PrinceJohnGoldLover extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '147_SSK',
            internalName: 'prince john_gold lover',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[BEAUTIFUL, LOVELY TAXES] <EXERT> — Play an item from your hand or discard with cost 5 or less for free, exerted.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['From your hand']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Item,
                        controller: RelativePlayer.Self,
                        zoneFilter: [ZoneName.Hand],
                        cardCondition: (card) => card.hasCost() && card.cost <= 5,
                        immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                            playAsType: CardType.Item,
                            entersExerted: true,
                            adjustCost: {
                                costAdjustType: CostAdjustType.Free
                            }
                        })
                    }),

                    ['From your discard']: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Item,
                        controller: RelativePlayer.Self,
                        zoneFilter: ZoneName.Discard,
                        cardCondition: (card) => card.hasCost() && card.cost <= 5,
                        immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                            playAsType: CardType.Item,
                            entersExerted: true,
                            adjustCost: {
                                costAdjustType: CostAdjustType.Free
                            }
                        })
                    })
                })
            })
        });
    }
}
