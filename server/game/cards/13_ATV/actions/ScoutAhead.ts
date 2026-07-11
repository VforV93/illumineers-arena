import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: If an opponent has more lore than you, gain 2 lore.
// flavor_text: When the odds seem longest, Mickey and Minnie will find their way through.

export default class ScoutAhead extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '104_ATV',
            internalName: 'scout ahead',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'If an opponent has more lore than you, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.lore > context.player.lore,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
