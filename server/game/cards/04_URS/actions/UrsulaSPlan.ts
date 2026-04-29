import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent chooses and exerts one of their characters. Those characters can't ready at the start of their next turn.
// flavor_text: With both the crown and the trident, together we would be unstoppable!

export default class UrsulaSPlan extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '63_URS',
            internalName: 'ursula\'s plan',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent chooses and exerts one of their characters. Those characters can\'t ready at the start of their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                choosingPlayer: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.exert(),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
                        }),
                    })),
                ]),
            },
        });
    }
}
