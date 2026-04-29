import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SNAP! BOOM! TWANG! Banish this item — Each opponent loses 2 lore.
// flavor_text: Simple in purpose, elaborate in execution—just like Ratigan.

export default class RatiganSMarvelousTrap extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '102_ROF',
            internalName: 'ratigan\'s marvelous trap',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SNAP! BOOM! TWANG!] Banish this item — Each opponent loses 2 lore.',
            cost: [AbilityHelper.costs.defeatSelf()],
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -2,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
        });
    }
}
