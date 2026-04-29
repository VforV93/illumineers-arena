import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: UNDER ARREST Characters with cost 2 or less can't challenge your characters.
// flavor_text: Relax, enjoy the trip. . . and don't get any ideas!

export default class GantuGalacticFederationCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '178_TFC',
            internalName: 'gantu_galactic federation captain',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[UNDER ARREST] Characters with cost 2 or less can\'t challenge your characters.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
                restrictedActionCondition: (context, _source) =>
                    context.source.isCharacter() &&
                    context.source.hasCost() &&
                    context.source.cost <= 2,
            }),
        });
    }
}
