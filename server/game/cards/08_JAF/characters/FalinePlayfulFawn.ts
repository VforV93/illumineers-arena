import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive ... PRECOCIOUS FRIEND While you have a character in play with more than each opposing character, this character gets +2.
export default class FalinePlayfulFawn extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '145_JAF',
            internalName: 'faline_playful fawn',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PRECOCIOUS FRIEND] While you have a character in play with more <STRENGTH> than each opposing character, this character gets +2 <LORE>.',
            condition: (context) => {
                const myChars = context.player.getPlayCharacters();
                const oppChars = context.player.opponent.getPlayCharacters();
                const myMaxStrength = Math.max(...myChars.map((c) => c.getStrength()));
                const oppMaxStrength = Math.max(...oppChars.map((c) => c.getStrength()));
                return myMaxStrength > oppMaxStrength;
            },
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 2,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
