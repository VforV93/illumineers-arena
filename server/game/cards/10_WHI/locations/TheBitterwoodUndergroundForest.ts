import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheBitterwoodUndergroundForest extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '135_WHI',
            internalName: 'the bitterwood_underground forest',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[GATHER RESOURCES] Once during your turn, whenever you move a character with 5 <STRENGTH> or more here, you may draw a card.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCharacterMovesToLocation: (event, context) =>
                    event.toLocation === context.source &&
                    event.player === context.source.controller &&
                    event.fromCharacter.isCharacter() &&
                    event.fromCharacter.getStrength() >= 5
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
