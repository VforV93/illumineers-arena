import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: AND I'M THE CAPTAIN! While you have 2 or more other characters in play, this character gets +2.
// flavor_text: Ahoy! There's lore out there, and I'm g-gonna find it!

export default class PigletPoohPirateCaptain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '16_INK',
            internalName: 'piglet_pooh pirate captain',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[AND I\'M THE CAPTAIN!] While you have 2 or more other characters in play, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source,
                }).length >= 2,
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
