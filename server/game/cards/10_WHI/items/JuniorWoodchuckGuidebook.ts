import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class JuniorWoodchuckGuidebook extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '66_WHI',
            internalName: 'junior woodchuck guidebook',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[THE BOOK KNOWS EVERYTHING] <EXERT>, <INK_COST> 1 - Banish this item — Draw 2 cards.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1), AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 })
        });
    }
}
