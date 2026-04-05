import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SHOW ME <EXERT>, 3 <INK_COST> — If you have no cards in your hand, draw a card.
export default class BeastsMirror extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '201_TFC',
            internalName: 'beast\'s mirror',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SHOW ME] <EXERT>, 3 <INK_COST> — If you have no cards in your hand, draw a card.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(3),
            ],
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.hand.length === 0,
                onTrue: AbilityHelper.immediateEffects.draw((context) => ({
                    target: context.player,
                    amount: 1,
                })),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
