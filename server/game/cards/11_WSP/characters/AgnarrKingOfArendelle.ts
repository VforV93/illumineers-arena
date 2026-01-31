import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AgnarrKingOfArendelle extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '114_WSP',
            internalName: 'agnarr_king of arendelle'
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PROTECTIVE INSTINCT] While you have a Queen character in play, this character gets +2<STRENGTH>.',
            condition: (context) => context.player.getPlayCharacters().some((card) => card.hasSomeSubtype(Subtype.Queen)),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
