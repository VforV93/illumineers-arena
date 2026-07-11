import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Discard your hand. Draw 2 cards.
// flavor_text: "You know, this happens a lot more often than you'd think."

export default class YouBrokeMySmolder extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '201_ATV',
            internalName: 'you broke my smolder',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Discard your hand. Draw 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.discardEntireHand({ target: context.player }),
                AbilityHelper.immediateEffects.draw({ amount: 2 }),
            ]),
        });
    }
}
