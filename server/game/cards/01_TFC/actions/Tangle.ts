import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent loses 1 lore.
// flavor_text: Stay right there! I mean, you don't have a choice, I guess. But still! Don't move! —Rapunzel

export default class Tangle extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '133_TFC',
            internalName: 'tangle',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent loses 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                loreAmount: -1,
                type: GainLoreType.Other,
                target: context.player.opponent,
            })),
        });
    }
}
