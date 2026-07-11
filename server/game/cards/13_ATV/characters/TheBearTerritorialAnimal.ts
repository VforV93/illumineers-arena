import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Savage Fury\ While this character has damage, he gets +3 {S}.

export default class TheBearTerritorialAnimal extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '112_ATV',
            internalName: 'the bear_territorial animal',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Savage Fury] While this character has damage, he gets +3 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.damage > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
