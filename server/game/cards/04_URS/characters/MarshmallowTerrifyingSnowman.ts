import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BEHEMOTH This character gets +1 for each card in your hand.
// flavor_text: You're very strong. Do you work out? —Olaf

export default class MarshmallowTerrifyingSnowman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '51_URS',
            internalName: 'marshmallow_terrifying snowman',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BEHEMOTH] This character gets +1 <STRENGTH> for each card in your hand.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => ({
                strength: context.source.controller.hand.length,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            })),
        });
    }
}
