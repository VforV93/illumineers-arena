import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LadyFamilyDog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '11_JAF',
            internalName: 'lady_family dog'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SOMEONE TO CARE FOR] When you play this character, you may play a character with cost 2 or less for free.',
            targetResolver: {
                zoneFilter: ZoneName.Hand,
                cardCondition: (card) => card.hasCost() && card.cost <= 2,
                cardTypeFilter: CardType.Character,
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: {
                        costAdjustType: CostAdjustType.Free
                    }
                })
            },
        });
    }
}
