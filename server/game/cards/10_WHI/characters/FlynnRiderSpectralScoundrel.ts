import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FlynnRiderSpectralScoundrel extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '81_WHI',
            internalName: 'flynn rider_spectral scoundrel',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'LL TAKE THAT] While there\'s a card under this character, he gets +2 <STRENGTH> and +1 <LORE>.',
            matchTarget: (card, context) => card.isCharacter() && card === context.source && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
