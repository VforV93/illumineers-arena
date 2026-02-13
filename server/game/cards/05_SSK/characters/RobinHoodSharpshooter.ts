import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, TargetMode } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RobinHoodSharpshooter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '118_SSK',
            internalName: 'robin hood_sharpshooter',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[MY GREATEST PERFORMANCE] Whenever this character quests, look at the top 4 cards of your deck. You may reveal an action card with cost 6 or less and play it for free. Put the rest in your discard.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isAction() && card.hasCost() && card.cost <= 6,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Action,
                    adjustCost: { costAdjustType: CostAdjustType.Free }
                }),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.discardSpecificCard()
            })
        });
    }
}
