import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LiloSnowArtist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '2_WSP',
            internalName: 'lilo_snow artist'
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CREATIVE INSPIRATION] While you have a character named Stitch in play, this character gets +1 <LORE>.',
            condition: (context) => context.player.hasCardInPlayWithTitle('Stitch', CardType.Character),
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
