import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'M THE STRONG ONE While you have another character in play, this character gets +2.
// flavor_text: There's no way Ursula's creatures are getting to that donkey.

export default class LuisaMadrigalRockOfTheFamily extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '184_URS',
            internalName: 'luisa madrigal_rock of the family',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'M THE STRONG ONE] While you have another character in play, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source,
                }).length >= 1,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
