import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Unequaled Cruelty\ While an opposing damaged character is in play, this character gets +2 {S}.

export default class TheQueenEvilRuler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_WIL',
            internalName: 'the queen_evil ruler',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Unequaled Cruelty] While an opposing damaged character is in play, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.opponent.getPlayCharacters({ condition: (c) => c.isCharacter() && c.damage > 0 }).length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
