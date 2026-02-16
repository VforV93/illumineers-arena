import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SOLID GROUND While this character is at a location, he gets +2 <STRENGTH>.
// flavor_text: Golly, this looked a lot easier from the ship. But I know I can make it—the crew is counting on me!

export default class MickeyMouseCourageousSailor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '115_AZS',
            internalName: 'mickey mouse_courageous sailor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SOLID GROUND] While this character is at a location, he gets +2 <STRENGTH>.',
            condition: (context) => context.source.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
