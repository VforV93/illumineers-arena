import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: IT'S TIME TO GO! While this character is at a location, he gets +1.
// flavor_text: I'd be lyin' if I said I ran the place, but welcome to the Pride Lands all the same!

export default class ZazuStewardOfThePrideLands extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '93_INK',
            internalName: 'zazu_steward of the pride lands',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[IT\'S TIME TO GO!] While this character is at a location, he gets +1 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.isInAnyLocation(),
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
