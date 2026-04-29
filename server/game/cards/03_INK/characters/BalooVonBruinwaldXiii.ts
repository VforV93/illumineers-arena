import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Bodyguard (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) LET'S MAKE LIKE A TREE When this character is banished, gain 2 lore.

export default class BalooVonBruinwaldXiii extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_INK',
            internalName: 'baloo_von bruinwald xiii',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[LET\'S MAKE LIKE A TREE] When this character is banished, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 2,
                type: GainLoreType.Other,
            }),
        });
    }
}
