import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent chooses and discards a card. Draw a card.
// flavor_text: Look me in the eye when I'm speaking to you.

export default class Hypnotize extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '98_ROF',
            internalName: 'hypnotize',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent chooses and discards a card. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player.opponent,
                    amount: 1,
                })),
                AbilityHelper.immediateEffects.draw(),
            ]),
        });
    }
}
