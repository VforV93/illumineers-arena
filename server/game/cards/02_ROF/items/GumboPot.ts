import AbilityHelper from '../../../AbilityHelper';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: THE BEST I'VE EVER TASTED — Remove 1 damage each from up to 2 chosen characters.
// flavor_text: A gift this special just got to be shared. —James

export default class GumboPot extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '167_ROF',
            internalName: 'gumbo pot',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[THE BEST I\'VE EVER TASTED] <EXERT> — Remove 1 damage each from up to 2 chosen characters.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 2,
                maxPerTarget: 1,
                maxTargets: 2,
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
