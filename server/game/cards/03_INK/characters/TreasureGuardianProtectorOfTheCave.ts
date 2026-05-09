import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHO DISTURBS MY SLUMBER? This character can't challenge or quest unless it is at a location.
// flavor_text: Only one may enter here.

export default class TreasureGuardianProtectorOfTheCave extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '58_INK',
            internalName: 'treasure guardian_protector of the cave',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[WHO DISTURBS MY SLUMBER?]',
            text: 'This character can\'t challenge or quest unless it is at a location.'
        });

        registrar.addConstantAbility({
            title: '[WHO DISTURBS MY SLUMBER?] This character can\'t challenge unless it is at a location.',
            hideFromPanel: true,
            condition: (context) => !context.source.isInAnyLocation(),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
        });

        registrar.addConstantAbility({
            title: '[WHO DISTURBS MY SLUMBER?] This character can\'t quest unless it is at a location.',
            hideFromPanel: true,
            condition: (context) => !context.source.isInAnyLocation(),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
        });
    }
}
