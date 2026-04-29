import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish chosen location or item.
// flavor_text: Oh, we're in trouble, big trouble! —Hermes

export default class RiseOfTheTitans extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '198_INK',
            internalName: 'rise of the titans',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen location or item.',
            targetResolver: {
                cardTypeFilter: [CardType.Location, CardType.Item],
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
