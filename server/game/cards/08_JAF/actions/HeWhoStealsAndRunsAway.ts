import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish chosen item. Draw a card.
export default class HeWhoStealsAndRunsAway extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '114_JAF',
            internalName: 'he who steals and runs away',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen item. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Item,
                    zoneFilter: ZoneName.Item,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.defeat(),
                })
            ]),
        });
    }
}
