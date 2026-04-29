import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'M YOUR MAN! While this character is at a location, he gets +2.
// flavor_text: My grandpa never told me about <this> place!

export default class MiloThatchSpiritedScholar extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '115_INK',
            internalName: 'milo thatch_spirited scholar',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'M YOUR MAN!] While this character is at a location, he gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.isInAnyLocation(),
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
