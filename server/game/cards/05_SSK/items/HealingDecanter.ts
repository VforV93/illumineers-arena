// rules_text: RENEWING ESSENCE <EXERT> — Remove up to 2 damage from chosen character.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class HealingDecanter extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '30_SSK',
            internalName: 'healing decanter',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[RENEWING ESSENCE] <EXERT> — Remove up to 2 damage from chosen character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter(),
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 2,
                    canChooseNoTargets: true,
                    isRemoving: true,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.damage > 0
                })
            }
        });
    }
}
