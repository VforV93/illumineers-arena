import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class QueenOfHeartsLosingHerTemper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '122_ARI',
            internalName: 'queen of hearts_losing her temper',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ROYAL PAIN] While this character has damage, she gets +3 <STRENGTH>.',
            condition: (context) => (context.source.damage ?? 0) > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 3,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
