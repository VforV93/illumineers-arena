import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class MaxGoofRebelliousTeen extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_FAB',
            internalName: 'max goof_rebellious teen',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PERSONAL SOUNDTRACK] When you play this character, you may pay 1 <INK_COST> to return a song card with cost 3 or less from your discard to your hand.',
            optional: true,
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            targetResolver: {
                cardTypeFilter: CardType.Song,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isSong() && card.hasCost() && card.cost <= 3,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
