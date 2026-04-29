import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each opponent chooses and discards 2 cards.
// flavor_text: You are more than what you have become. —Mufasa

export default class YouHaveForgottenMe extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '31_TFC',
            internalName: 'you have forgotten me',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent chooses and discards 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 2,
            })),
        });
    }
}
