import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PatchPlayfulPup extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '25_JAF',
            internalName: 'patch_playful pup',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PUPPY BARKING] While you have another Puppy character in play, this character gets +1 <LORE>.',
            condition: (context) => context.source.owner.getPlayCharacters().some((card) => card.isCharacter() && card !== context.source && card.hasSomeSubtype(Subtype.Puppy)),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 })
        });
    }
}
