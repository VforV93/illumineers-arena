import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen exerted character can't ready at the start of their next turn.
export default class ImStuck extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '63_ROF',
            internalName: 'i\'m stuck!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen exerted character can\'t ready at the start of their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.exerted === true,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup,
                    }),
                })),
            },
        });
    }
}
