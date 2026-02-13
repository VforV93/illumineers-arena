import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class PennyTheOrphanCleverChild extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '171_ARI',
            internalName: 'penny the orphan_clever child',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[OUR BOTTLE WORKED!] While you have a Hero character in play, this character gains Ward.',
            condition: (context) =>
                context.source.owner.getPlayCharacters().some((c) => c.isCharacter() && c.hasSomeSubtype(Subtype.Hero)),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward })
        });
    }
}
