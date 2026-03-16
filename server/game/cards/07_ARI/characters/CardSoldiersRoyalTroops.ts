import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: TAKE POINT While a damaged character is in play, this character gets +2 <STRENGTH>.
// flavor_text: The Three of Hearts raised his spear and whispered to himself, While others fall, a Queen's soldier stands tall.

export default class CardSoldiersRoyalTroops extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '129_ARI',
            internalName: 'card soldiers_royal troops',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[TAKE POINT] While a damaged character is in play, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => {
                const allInPlay = [
                    ...context.player.getPlayCharacters(),
                    ...context.player.opponent.getPlayCharacters()
                ];
                return allInPlay.some((c) => c.damage > 0);
            },
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
