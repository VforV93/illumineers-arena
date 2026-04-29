import AbilityHelper from '../../../AbilityHelper';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import type { Card } from '../../../core/card/Card';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: BROOM CLOSET Your characters named Magic Broom may move here for free. MAGICAL POWER Characters get +1 while here.
// flavor_text: Everything you need to make some magic.

export default class TheSorcererSTowerWondrousWorkspace extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '68_INK',
            internalName: 'the sorcerer\'s tower_wondrous workspace',
        };
    }

    public isMoveFreeForCharacter (_context: AbilityContext, character: Card): boolean {
        return (
            character.isCharacter() &&
            character.controller === this.controller &&
            character.hasName('Magic Broom')
        );
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        // MAGICAL POWER — Characters get +1 {S} while here.
        registrar.addConstantAbility({
            title: '[MAGICAL POWER] Characters get +1 <STRENGTH> while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
