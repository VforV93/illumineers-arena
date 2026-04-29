import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Resist +1 (Damage dealt to this character is reduced by 1.) NOT SO SMALL ANYMORE While you have no cards in your hand, this character can challenge ready characters.

export default class PigletSturdySwordsman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_URS',
            internalName: 'piglet_sturdy swordsman',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NOT SO SMALL ANYMORE] While you have no cards in your hand, this character can challenge ready characters.',
            condition: (context) => context.source.controller.hand.length === 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.canAttackReadyCharacters(),
        });
    }
}
