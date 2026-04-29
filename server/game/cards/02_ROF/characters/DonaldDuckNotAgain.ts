import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) PHOOEY! This character gets +1 {L} for each 1 damage on him.

export default class DonaldDuckNotAgain extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '106_ROF',
            internalName: 'donald duck_not again!',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PHOOEY!] This character gets +1 <STRENGTH> for each 1 damage on him.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card) => ({
                strength: 0,
                willpower: 0,
                lore: card.isCharacter() ? (card.damage ?? 0) : 0,
                moveCost: 0,
                singerValue: 0,
            })),
        });
    }
}
