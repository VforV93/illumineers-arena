import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: FIXED IN NO TIME When this item is banished, you pay 2 <INK_COST> less for the next item you play this turn.
// flavor_text: I use this one a lot more than you'd think! —Maurice

export default class UnconventionalTool extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '150_ARI',
            internalName: 'unconventional tool',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[FIXED IN NO TIME] When this item is banished, you pay 2 <INK_COST> less for the next item you play this turn.',
            when: {
                onCardBanished: (event, context) => event.card === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'pay 2 less for the next item',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Item,
                    limit: AbilityLimit.perRound(1),
                    amount: 2
                })
            })
        });
    }
}
