import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: KNOWLEDGE , 1 — Gain 1 lore.
// flavor_text: Illumineers seek the power of knowledge—but must be aware of the price.

export default class TheSorcererSSpellbook extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '68_ROF',
            internalName: 'the sorcerer\'s spellbook',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[KNOWLEDGE] <EXERT>, 1 <INK_COST> — Gain 1 lore.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other,
            }),
        });
    }
}
