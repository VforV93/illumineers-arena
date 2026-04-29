import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Draw 2 cards, then choose and discard 2 cards.
// flavor_text: Who has time to read labels?

export default class Ransack extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '199_TFC',
            internalName: 'ransack',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw 2 cards, then choose and discard 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
            ifYouDo: () => ({
                title: 'Choose and discard 2 cards.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 2,
                })),
            }),
        });
    }
}
