import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Sunglasses extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '202_AZS',
            internalName: 'sunglasses',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SPYCRAFT] <EXERT> — Draw a card, then choose and discard a card.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            then: {
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand({ amount: 1 }),
            },
        });
    }
}
