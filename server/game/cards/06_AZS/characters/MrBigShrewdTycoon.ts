import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: REPUTATION This character can't be challenged by characters with 2 <STRENGTH> or greater.

export default class MrBigShrewdTycoon extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '174_AZS',
            internalName: 'mr. big_shrewd tycoon',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[REPUTATION] This character can\'t be challenged by characters with 2 <STRENGTH> or greater.',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
                restrictedActionCondition: (context) =>
                    context.source.isCharacter() && context.source.getStrength() >= 2,
            }),
        });
    }
}
