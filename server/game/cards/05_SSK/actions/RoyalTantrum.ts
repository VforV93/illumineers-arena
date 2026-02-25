// rules_text: Banish any number of your items, then draw a card for each item banished this way.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import * as Helpers from '../../../core/utils/Helpers';

export default class RoyalTantrum extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '161_SSK',
            internalName: 'royal tantrum',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish any number of your items, then draw a card for each item banished this way.',
            targetResolver: {
                mode: TargetMode.Unlimited,
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            },
            ifYouDo: (context) => ({
                title: 'Draw a card for each item banished.',
                immediateEffect: AbilityHelper.immediateEffects.draw({
                    amount: Helpers.asArray(context.target).length
                })
            })
        });
    }
}
