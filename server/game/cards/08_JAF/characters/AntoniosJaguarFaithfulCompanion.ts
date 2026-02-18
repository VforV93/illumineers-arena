import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU WANT TO GO WHERE? When you play this character, if you have a character named Antonio Madrigal in play, gain 1 lore.
export default class AntoniosJaguarFaithfulCompanion extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '31_JAF',
            internalName: 'antonio\'s jaguar_faithful companion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOU WANT TO GO WHERE?] When you play this character, if you have a character named Antonio Madrigal in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Antonio Madrigal', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}

