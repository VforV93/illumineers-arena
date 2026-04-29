import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: BRING BACK TO LIFE , 3 — Return a character card with Support from your discard to your hand.
// flavor_text: Hope shines in even the darkest situations.

export default class DragonGem extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '33_ROF',
            internalName: 'dragon gem',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[BRING BACK TO LIFE] <EXERT>, 3 <INK_COST> — Return a character card with Support from your discard to your hand.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(3)
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Support),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
