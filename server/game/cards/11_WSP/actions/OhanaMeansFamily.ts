import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class OhanaMeansFamily extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '32_WSP',
            internalName: 'ohana means family',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Remove all damage from chosen character of yours. Draw a card for each 1 damage removed this way.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({ amount: context.target.damage }))
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'Draw a card for each 1 damage removed this way.',
                thenCondition: () => ifYouDoContext.events[0].damageHealed > 0,
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: ifYouDoContext.events[0].damageHealed })
            })
        });
    }
}