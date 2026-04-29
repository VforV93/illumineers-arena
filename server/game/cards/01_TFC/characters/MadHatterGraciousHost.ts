import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TEA PARTY Whenever this character is challenged, you may draw a card.
// flavor_text: Mad Hatter: Would you like a little more tea? Alice: I haven't had any yet, so I can't very well take more.

export default class MadHatterGraciousHost extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '86_TFC',
            internalName: 'mad hatter_gracious host',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TEA PARTY] Whenever this character is challenged, you may draw a card.',
            optional: true,
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.getAllTargets()?.some((t) => t === context.source),
            },
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
