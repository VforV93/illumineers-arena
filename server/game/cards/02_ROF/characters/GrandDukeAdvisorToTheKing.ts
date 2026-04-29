import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YES, YOUR MAJESTY Your Prince, Princess, King, and Queen characters get +1.
// flavor_text: He takes being opinionated to a higher level.

export default class GrandDukeAdvisorToTheKing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '9_ROF',
            internalName: 'grand duke_advisor to the king',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YES, YOUR MAJESTY] Your Prince, Princess, King, and Queen characters get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                (
                    card.hasSomeSubtype(Subtype.Prince) ||
                    card.hasSomeSubtype(Subtype.Princess) ||
                    card.hasSomeSubtype(Subtype.King) ||
                    card.hasSomeSubtype(Subtype.Queen)
                ),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
