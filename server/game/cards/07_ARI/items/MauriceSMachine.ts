import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: BREAK DOWN When this item is banished, you may return an item card with cost 2 or less from your discard to your hand.
// flavor_text: I hope it does what I built it to do! —Maurice

export default class MauriceSMachine extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '151_ARI',
            internalName: 'maurice\'s machine',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[BREAK DOWN] When this item is banished, you may return an item card with cost 2 or less from your discard to your hand.',
            optional: true,
            when: {
                onCardBanished: (event, context) => event.card === context.source
            },
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                cardCondition: (card) => card.isItem() && card.hasCost() && card.cost <= 2,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
