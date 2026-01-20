import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AnnaBravingTheStorm extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '137_URS',
            internalName: 'anna_braving the storm',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I WAS BORN READY] If you have another Hero character in play, this character gets +1<LORE>.',
            condition: (context) => context.source.owner.getPlayCharacters().some((character) => character.hasSomeSubtype(Subtype.Hero) && character.uuid !== context.source.uuid),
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