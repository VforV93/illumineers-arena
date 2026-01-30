import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LiloRockStar extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_WSP',
            internalName: 'lilo_rock star'
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[I\'LL COUNT YOU IN] Whenever this character quests, you may play a character with cost 2 or less from your discard for free.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Character,
                    adjustCost: {
                        costAdjustType: CostAdjustType.Free
                    }
                })
            }
        });
    }
}
