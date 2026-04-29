import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { WildcardCardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: FOREST'S GIFT — Deal 1 damage to chosen damaged character or location. A BIT OF A LARK Whenever a character of yours named Robin Hood quests, you may ready this item.
// flavor_text: The forest always provides just what you need. —Robin Hood

export default class RobinSBow extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '98_INK',
            internalName: 'robin\'s bow',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[FOREST\'S GIFT] — Deal 1 damage to chosen damaged character or location.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: WildcardCardType.Any,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyAttackable,
                cardCondition: (card) => card.canBeDamaged() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    target: context.target,
                    amount: 1,
                })),
            },
        });

        registrar.addTriggeredAbility({
            title: '[A BIT OF A LARK] Whenever a character of yours named Robin Hood quests, you may ready this item.',
            optional: true,
            when: {
                onQuest: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.hasName('Robin Hood'),
            },
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({ target: context.source })),
        });
    }
}
