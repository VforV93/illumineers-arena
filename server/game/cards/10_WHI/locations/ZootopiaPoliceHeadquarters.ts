import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class ZootopiaPoliceHeadquarters extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '203_WHI',
            internalName: 'zootopia_police headquarters',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[NEW INFORMATION] Once during your turn, whenever you move a character here, you may draw a card, then choose and discard a card.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCharacterMovesToLocation: (event, context) =>
                    (event.card === context.source || event.toLocation === context.source) &&
                    event.player === context.source.controller
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1
                }))
            ])
        });
    }
}
