// rules_text: IMPRESS THE PRINCESS While you have a character named Snow White in play, this character gains Bodyguard.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BashfulAdoringKnight extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '189_SSK',
            internalName: 'bashful_adoring knight',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[IMPRESS THE PRINCESS] While you have a character named Snow White in play, this character gains Bodyguard.',
            condition: (context) => context.source.owner.getPlayCharacters().some((c) => c.title === 'Snow White'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Bodyguard })
        });
    }
}
