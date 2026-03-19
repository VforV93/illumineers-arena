import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ChiefBogoGazelleFan extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '11_AZS',
            internalName: 'chief bogo_gazelle fan',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YOU LIKE GAZELLE TOO?] While you have a character named Gazelle in play, this character gains Singer 6.',
            condition: (context) => context.player.hasSomePlayCharacter({ condition: (card) => card.title?.toLowerCase() === 'gazelle' }),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Singer, amount: 6 }),
        });
    }
}
