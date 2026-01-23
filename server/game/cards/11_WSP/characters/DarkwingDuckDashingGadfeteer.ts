import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

export default class DarkwingDuckDashingGadfeteer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '150_WSP',
            internalName: 'darkwing duck_dashing gadgeteer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[MODERN MARVEL] Whenever this character quests, you may put an item card from your discard on the bottom of your deck. If you do, you may play an item with cost 5 or less from your discard for free.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'If you do, you may play an item with cost 5 or less from your discard for free.',
                thenCondition: () => ifYouDoContext.target.length > 0,
                targetResolver: {
                    cardTypeFilter: CardType.Item,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => card.hasCost() && card.cost <= 5,
                    immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                        playAsType: CardType.Item,
                        adjustCost: {
                            costAdjustType: CostAdjustType.Free
                        }
                    })
                }
            })
        });
    }
}