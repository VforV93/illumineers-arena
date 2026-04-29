import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, GainLoreType, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish chosen item. Its player gains 2 lore.
// flavor_text: This could be just the thing I need to get my invention working.

export default class Glean extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '163_URS',
            internalName: 'glean',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen item. Its player gains 2 lore.',
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            then: (thenContext) => ({
                title: 'Its player gains 2 lore.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 2,
                    type: GainLoreType.Other,
                    target: [thenContext.target?.controller]
                })
            })
        });
    }
}
