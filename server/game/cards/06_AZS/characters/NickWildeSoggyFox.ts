import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NICE TO HAVE A PARTNER While you have another character with Support in play, this character gets +2.

export default class NickWildeSoggyFox extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '148_AZS',
            internalName: 'nick wilde_soggy fox',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NICE TO HAVE A PARTNER] While you have another character with Support in play, this character gets +2 <STRENGTH>.',
            condition: (context) => context.source.owner.getPlayCharacters().some(
                (character) => character.uuid !== context.source.uuid && character.hasSomeKeyword(KeywordName.Support)
            ),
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
