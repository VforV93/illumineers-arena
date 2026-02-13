import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PerditaOnTheLookout extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '14_JAF',
            internalName: 'perdita_on the lookout',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[KEEPING WATCH] While you have a Puppy character in play, this character gets +1 <WILLPOWER>.',
            condition: (context) => context.source.owner.getPlayCharacters().some((card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Puppy)),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 1, lore: 0, moveCost: 0, singerValue: 0 })
        });
    }
}
