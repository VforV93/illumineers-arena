import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { GainLoreType } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Thievery extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '128_AZS',
            internalName: 'thievery',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen opponent loses 1 lore. Gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous((context) => [
                AbilityHelper.immediateEffects.gainLore({ loreAmount: -1, type: GainLoreType.Other, target: context.player.opponent }),
                AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
            ]),
        });
    }
}
