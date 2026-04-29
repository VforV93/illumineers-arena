import AbilityHelper from '../../../AbilityHelper';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import type { Card } from '../../../core/card/Card';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: THIS IS OUR SHIP Characters gain Evasive while here. (Only characters with Evasive can challenge them.) HEAVE TOGETHER NOW If you have a character here, you pay 2 less to move a character of yours here.

export default class RlsLegacySolarGalleon extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '136_INK',
            internalName: 'rls legacy_solar galleon',
        };
    }

    public isMoveFreeForCharacter (_context: AbilityContext, _character: Card): boolean {
        return false;
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        // THIS IS OUR SHIP — Characters gain Evasive while here.
        registrar.addConstantAbility({
            title: '[THIS IS OUR SHIP] Characters gain Evasive while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });

        // HEAVE TOGETHER NOW — If you have a character here, you pay 2 less to move a character of yours here.
        registrar.addConstantAbility({
            title: '[HEAVE TOGETHER NOW] If you have a character here, you pay 2 less to move a character of yours here.',
            condition: (context) => context.source.charactersIn.length > 0,
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, _context) => ({
                strength: 0,
                willpower: 0,
                lore: 0,
                moveCost: -2,
                singerValue: 0,
            })),
        });
    }
}
