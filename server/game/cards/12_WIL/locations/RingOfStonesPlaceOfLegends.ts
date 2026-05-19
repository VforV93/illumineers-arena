import AbilityHelper from '../../../AbilityHelper';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import type { Card } from '../../../core/card/Card';
import { LocationCard } from '../../../core/card/LocationCard';
import { GainLoreType } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Follow Your Fate\ Your exerted characters can move here for free. \Part the Veil\ Once during your turn, whenever a character moves here, gain 1 lore.

export default class RingOfStonesPlaceOfLegends extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '68_WIL',
            internalName: 'ring of stones_place of legends',
        };
    }

    public isMoveFreeForCharacter (_context: AbilityContext, character: Card): boolean {
        return character.isCharacter() &&
          character.controller === this.controller &&
          character.exerted;
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[Part the Veil] Once during your turn, whenever a character moves here, gain 1 lore.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCharacterMovesToLocation: (event, context) =>
                    event.toLocation === context.source &&
                    event.player === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
        });
    }
}
