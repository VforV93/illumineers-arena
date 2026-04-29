import AbilityHelper from '../../../AbilityHelper';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: REBUILD — Remove up to 2 damage from chosen location.
// flavor_text: The right tool makes all the difference.

export default class WildcatSWrench extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '31_INK',
            internalName: 'wildcat\'s wrench',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[REBUILD] <EXERT> — Remove up to 2 damage from chosen location.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Location,
                zoneFilter: WildcardZoneName.AnyPlay,
                isRemoving: true,
            }),
        });
    }
}
