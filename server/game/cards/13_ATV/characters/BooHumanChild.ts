import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Making Memories\ While you have 5 or more cards in your inkwell, this character gets +2 {L}.

export default class BooHumanChild extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '160_ATV',
            internalName: 'boo_human child',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Making Memories] While you have 5 or more cards in your inkwell, this character gets +2 <LORE>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.inkwell.length >= 5,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 2, moveCost: 0, singerValue: 0 }),
        });
    }
}
