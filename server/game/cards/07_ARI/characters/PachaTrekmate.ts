import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FULL PACK While you have more cards in your hand than each opponent, this character gets +2.
// flavor_text: He liked to prepare for any emergency. They happened frequently with Kuzco around.

export default class PachaTrekmate extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '102_ARI',
            internalName: 'pacha_trekmate',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FULL PACK] While you have more cards in your hand than each opponent, this character gets +2 <LORE>.',
            condition: (context) =>
                context.player.hand.length >
                context.player.opponent.hand.length,
            matchTarget: (card, context) => card === context.source,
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
