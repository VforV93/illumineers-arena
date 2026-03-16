import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STILL USEFUL While you have an item card in your discard, this character gets +2.
// flavor_text: Top shelf? Pshaw! If it's a book the mademoiselle wants, I'll find a way to get it for her!

export default class CogsworthClimbingClock extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '130_ARI',
            internalName: 'cogsworth_climbing clock',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[STILL USEFUL] While you have an item card in your discard, this character gets +2<STRENGTH>.',
            condition: (context) => context.player.getDiscardCards({ type: CardType.Item }).length > 0,
            matchTarget: (card, context) => card === context.source,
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
