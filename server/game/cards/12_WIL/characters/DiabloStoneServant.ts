import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Cruel Intent\ While you have a Villain character in play, this character gets +2 {S} and +1 {L}. \Villainous Bond\ While this character is exerted, your Villain characters can't be challenged.

export default class DiabloStoneServant extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '196_WIL',
            internalName: 'diablo_stone servant',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Cruel Intent] While you have a Villain character in play, this character gets +2 <STRENGTH> and +1 <LORE>.',
            condition: (context) =>
                context.player.getPlayCharacters({ condition: (card) => card.hasSomeSubtype(Subtype.Villain) }).length > 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
        });

        registrar.addConstantAbility({
            title: '[Villainous Bond] While this character is exerted, your Villain characters can\'t be challenged.',
            condition: (context) => context.source.exerted === true,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Villain),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
