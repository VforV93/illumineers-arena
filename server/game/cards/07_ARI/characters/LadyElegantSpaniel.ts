import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LadyElegantSpaniel extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '100_ARI',
            internalName: 'lady_elegant spaniel'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[A DOG\'S LIFE] While you have a character named Tramp in play, this character gets +1 <LORE>.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Tramp', CardType.Character),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
