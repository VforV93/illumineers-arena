import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class TheColonelOldSheepdog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '17_JAF',
            internalName: 'the colonel_old sheepdog',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[WE\'VE GOT \'EM OUTNUMBERED] While you have 3 or more Puppy characters in play, this character gets +2 <STRENGTH> and +2 <LORE>.',
            condition: (context) => context.source.owner.getPlayCharacters().filter((card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Puppy)).length >= 3,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 2, moveCost: 0, singerValue: 0 })
        });
    }
}
