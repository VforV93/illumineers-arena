// rules_text: Draw 3 cards, then put 2 cards from your hand on the top of your deck in any order.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

export default class HypnoticDeduction extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '94_SSK',
            internalName: 'hypnotic deduction',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw 3 cards, then put 2 cards from your hand on the top of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 3 }),
            then: {
                title: 'Put 2 cards from your hand on the top of your deck in any order.',
                targetResolver: {
                    mode: TargetMode.Exactly,
                    numCards: 2,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Hand,
                    immediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({})
                }
            }
        });
    }
}
