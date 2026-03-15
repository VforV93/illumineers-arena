import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COOLEST COLLECTION When you play this character, return up to 2 item cards from your discard to your hand. I'M BEAUTIFUL, BABY! Whenever this character quests, you may play an item for free.

export default class TamatoaHappyAsAClam extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '162_ARI',
            internalName: 'tamatoa_happy as a clam',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[COOLEST COLLECTION] When you play this character, return up to 2 item cards from your discard to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            })
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[I\'M BEAUTIFUL, BABY!] Whenever this character quests, you may play an item for free.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Hand,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Item,
                    adjustCost: { costAdjustType: CostAdjustType.Free }
                })
            })
        });
    }
}
