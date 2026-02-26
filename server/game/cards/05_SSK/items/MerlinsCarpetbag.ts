// rules_text: HOCKETY POCKETY <EXERT>, 1 — Return an item card from your discard to your hand.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MerlinsCarpetbag extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '167_SSK',
            internalName: 'merlin\'s carpetbag',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[HOCKETY POCKETY] <EXERT>, 1 <INK_COST> — Return an item card from your discard to your hand.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1)
            ],
            targetResolver: {
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
