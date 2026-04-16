import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TwinFire extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '197_AZS',
            internalName: 'twin fire',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen character. Then, you may choose and discard a card to deal 2 damage to another chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
            then: (context) => ({
                title: 'You may choose and discard a card to deal 2 damage to another chosen character.',
                optional: true,
                cannotTargetFirst: true,
                cost: AbilityHelper.costs.discardCardFromOwnHand(),
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    cardCondition: (card) => card.uuid !== context.target?.uuid,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
                },
            }),
        });
    }
}