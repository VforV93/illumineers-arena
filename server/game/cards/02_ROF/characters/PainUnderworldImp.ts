import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COMING, YOUR MOST LUGUBRIOUSNESS While this character has 5 or more strength, he gets +2.
// flavor_text: Get a move on! I'm a busy god, lots to do—meetings, curses, a little light scheming.%—Hades

export default class PainUnderworldImp extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '86_ROF',
            internalName: 'pain_underworld imp',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[COMING, YOUR MOST LUGUBRIOUSNESS] While this character has 5 or more <STRENGTH>, he gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.getStrength() >= 5,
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
