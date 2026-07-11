import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Jump Scare\ While you have 5 or more cards in your inkwell, this character gets +2 {S}.

export default class SulleyStrategicScarer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '152_ATV',
            internalName: 'sulley_strategic scarer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Jump Scare] While you have 5 or more cards in your inkwell, this character gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.inkwell.length >= 5,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
