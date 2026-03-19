import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RoxannePowerlineFan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '113_FAB',
            internalName: 'roxanne_powerline fan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CONCERT LOVER] While you have a character with Singer in play, this character gets +1 <STRENGTH> and +1 <WILLPOWER>.',
            condition: (context) => context.source.owner.getPlayCharacters().some((card) => card.hasSomeKeyword(KeywordName.Singer)),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 1,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}

