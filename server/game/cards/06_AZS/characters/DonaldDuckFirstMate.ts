import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CAPTAIN ON DECK While you have a Captain character in play, this character gets +2 <LORE>.
// flavor_text: A promotion! It's about time someone recognized my natural leadership skills!

export default class DonaldDuckFirstMate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '80_AZS',
            internalName: 'donald duck_first mate',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CAPTAIN ON DECK] While you have a Captain character in play, this character gets +2 <LORE>.',
            condition: (context) => context.player.hasSomePlayCharacter({
                condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Captain)
            }),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 2,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
