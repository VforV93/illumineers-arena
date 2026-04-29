import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: AYE AYE, CAPTAIN While you have a Captain character in play, this character gets +1.
// flavor_text: A pirate must be tough, loyal, and strong. Smart doesn't even make the list.

export default class StarkeyHookSHenchman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_TFC',
            internalName: 'starkey_hook\'s henchman',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[AYE AYE, CAPTAIN] While you have a Captain character in play, this character gets +1 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.hasSomePlayCharacter({
                    condition: (c) => c.isCharacter() && c.hasSomeSubtype(Subtype.Captain),
                }),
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
