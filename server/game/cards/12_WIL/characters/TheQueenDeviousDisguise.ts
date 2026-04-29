import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Evil Scheme\ When you play this character, you may draw a card. If you do, each opponent gains 2 lore. \Jealous Heart\ While an opponent has more lore than you, this character gets +2 {L}.

export default class TheQueenDeviousDisguise extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '90_WIL',
            internalName: 'the queen_devious disguise',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Evil Scheme] When you play this character, you may draw a card. If you do, each opponent gains 2 lore.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            ifYouDo: {
                title: 'Each opponent gains 2 lore.',
                immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                    target: context.player.opponent,
                    loreAmount: 2,
                    type: GainLoreType.Other,
                })),
            },
        });

        registrar.addConstantAbility({
            title: '[Jealous Heart] While an opponent has more lore than you, this character gets +2 <LORE>.',
            condition: (context) => context.source.owner.opponent.lore > context.source.owner.lore,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 2, moveCost: 0, singerValue: 0 }),
        });
    }
}
