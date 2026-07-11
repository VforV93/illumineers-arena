import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Each player puts the top 2 cards of their deck into their inkwell facedown and exerted.

export default class PowerSurge extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '166_ATV',
            internalName: 'power surge',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each player puts the top 2 cards of their deck into their inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const cards = [
                    ...context.player.getTopCardsOfDeck(2),
                    ...context.player.opponent.getTopCardsOfDeck(2),
                ];
                return cards.map((card) => AbilityHelper.immediateEffects.inkCard({ target: card }));
            }),
        });
    }
}
