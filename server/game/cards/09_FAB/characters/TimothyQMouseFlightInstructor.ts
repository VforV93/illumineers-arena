import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TimothyQMouseFlightInstructor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_FAB',
            internalName: 'timothy q. mouse_flight instructor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LET\'S SHOW \'EM, DUMBO!] While you have a character with Evasive in play, this character gets +1<LORE>.',
            condition: (context) => context.source.owner.getPlayCharacters().some((card) => card.hasSomeKeyword(KeywordName.Evasive)),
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

