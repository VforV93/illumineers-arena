import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 6 (You may pay 6 to play this on top of one of your characters named Genie.) Evasive (Only characters with Evasive can challenge this character.) PHENOMENAL COSMIC POWER! Whenever this character quests, you may play an action with cost 5 or less for free.

export default class GeniePowersUnleashed extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_TFC',
            internalName: 'genie_powers unleashed',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[PHENOMENAL COSMIC POWER!] Whenever this character quests, you may play an action with cost 5 or less for free.',
            targetResolver: {
                canChooseNoCards: true,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Action,
                cardCondition: (card) => card.hasCost() && card.cost <= 5,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Action,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                }),
            },
        });
    }
}
