import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class LoseTheWay extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '63_AZS',
            internalName: 'lose the way',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Exert chosen character. Then, you may choose and discard a card. If you do, the exerted character can\'t ready at the start of their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.exert()
            },
            then: (thenContext) => ({
                title: 'You may choose and discard a card. If you do, the exerted character can\'t ready at the start of their next turn.',
                optional: true,
                cost: AbilityHelper.costs.discardCardFromOwnHand(),
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn(() => ({
                    target: thenContext.target,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                    })
                }))
            })
        });
    }
}
