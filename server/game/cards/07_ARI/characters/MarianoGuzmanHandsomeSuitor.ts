import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I SEE YOU While you have a character named Dolores Madrigal in play, this character gets +1.
// flavor_text: The puzzles of the heart are trickier than anything Archazia could come up with.

export default class MarianoGuzmanHandsomeSuitor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '16_ARI',
            internalName: 'mariano guzman_handsome suitor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I SEE YOU] While you have a character named Dolores Madrigal in play, this character gets +1 <LORE>.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Dolores Madrigal', CardType.Character),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
