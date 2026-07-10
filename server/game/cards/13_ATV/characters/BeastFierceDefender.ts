import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Formidable Love\ While you have a character named Belle in play, this character gets +2 {S}.
// flavor_text: The Beast treasured two things above all: the enchanted rose and the love who could break his curse.

export default class BeastFierceDefender extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '122_ATV',
            internalName: 'beast_fierce defender',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Formidable Love] While you have a character named Belle in play, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.getPlayCharacters({ condition: (c) => c.hasName('Belle') }).length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
