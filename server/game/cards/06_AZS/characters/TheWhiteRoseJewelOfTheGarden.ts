import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TheWhiteRoseJewelOfTheGarden extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '40_AZS',
            internalName: 'the white rose_jewel of the garden',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[A WEALTH OF HAPPINESS] When you play this character, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
        });
    }
}