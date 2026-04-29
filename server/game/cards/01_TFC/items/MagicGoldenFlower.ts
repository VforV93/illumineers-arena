import AbilityHelper from '../../../AbilityHelper';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

// rules_text: HEALING POLLEN Banish this item — Remove up to 3 damage from chosen character.
// flavor_text: Once upon a time, a single drop of sunlight fell from the heavens.. . . —Flynn Rider

export default class MagicGoldenFlower extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '169_TFC',
            internalName: 'magic golden flower',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[HEALING POLLEN] Banish this item — Remove up to 3 damage from chosen character.',
            cost: AbilityHelper.costs.defeatSelf(),
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 3,
                maxPerTarget: 3,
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
