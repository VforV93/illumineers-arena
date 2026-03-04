// rules_text: If chosen opponent has more cards in their hand than you, draw cards until you have the same number.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';

export default class RememberWhoYouAre extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '97_SSK',
            internalName: 'remember who you are',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'If chosen opponent has more cards in their hand than you, draw cards until you have the same number.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.hand.length > context.player.hand.length,
                onTrue: AbilityHelper.immediateEffects.draw((context) => ({
                    amount: Math.max(0, context.player.opponent.hand.length - context.player.hand.length)
                })),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
