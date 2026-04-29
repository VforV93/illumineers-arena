import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish chosen item.
// flavor_text: No one throws a tantrum like a beast.

export default class Break extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '196_TFC',
            internalName: 'break',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen item.',
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
