import AbilityHelper from '../../../AbilityHelper';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import type { Card } from '../../../core/card/Card';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: LOOK ALIVE, YOU SWABS! Characters gain Rush while here. (They can challenge the turn they're played.) ALL HANDS ON DECK! Your Pirate characters may move here for free.

export default class JollyRogerHookSShip extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '135_INK',
            internalName: 'jolly roger_hook\'s ship',
        };
    }

    public isMoveFreeForCharacter (_context: AbilityContext, character: Card): boolean {
        return (
            character.isCharacter() &&
            character.controller === this.controller &&
            character.hasSomeSubtype(Subtype.Pirate)
        );
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        // LOOK ALIVE, YOU SWABS! — Characters gain Rush while here.
        registrar.addConstantAbility({
            title: '[LOOK ALIVE, YOU SWABS!] Characters gain Rush while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Rush),
        });
    }
}
