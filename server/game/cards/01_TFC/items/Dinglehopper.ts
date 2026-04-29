import AbilityHelper from '../../../AbilityHelper';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: STRAIGHTEN HAIR — Remove up to 1 damage from chosen character.
// flavor_text: Enjoy the finest of human hairstyles!

export default class Dinglehopper extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '32_TFC',
            internalName: 'dinglehopper',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[STRAIGHTEN HAIR] <EXERT> — Remove up to 1 damage from chosen character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 1,
                maxPerTarget: 1,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                zoneFilter: WildcardZoneName.AnyPlay,
                isRemoving: true,
            }),
        });
    }
}
