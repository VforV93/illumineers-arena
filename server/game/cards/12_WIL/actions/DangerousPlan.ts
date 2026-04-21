import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Draw 2 cards. Then, discard a card at random.
// flavor_text: Audrey: "<This> was your plan?!" Milo: "I didn't anticipate the flowers, but it can still work!"

export default class DangerousPlan extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '133_WIL',
            internalName: 'dangerous plan',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw 2 cards. Then, discard a card at random.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 2 }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                    random: true,
                })),
            ]),
        });
    }
}
