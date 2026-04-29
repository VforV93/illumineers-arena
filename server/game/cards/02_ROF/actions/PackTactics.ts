import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Gain 1 lore for each damaged character opponents have in play.
// flavor_text: Pacha: You want to survive the jungle? Start thinking like you belong here.%Kuzco: No problem... Grrr, look at me, I'm a jaguar.

export default class PackTactics extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '100_ROF',
            internalName: 'pack tactics',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Gain 1 lore for each damaged character opponents have in play.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: context.player.opponent.getPlayCharacters({ condition: (c) => c.isCharacter() && c.damage > 0 }).length,
                type: GainLoreType.Other,
            })),
        });
    }
}
