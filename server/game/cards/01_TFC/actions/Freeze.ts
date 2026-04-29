import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Exert chosen opposing character.
// flavor_text: It's time for you to chill.

export default class Freeze extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '63_TFC',
            internalName: 'freeze',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Exert chosen opposing character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
