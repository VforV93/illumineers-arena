import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MullinsSeasonedShipmate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '177_AZS',
            internalName: 'mullins_seasoned shipmate',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FALL IN LINE] While you have a character named Mr. Smee in play, this character gains Resist +1.',
            condition: (context) => context.player.hasSomePlayCharacter({ condition: (card) => card.title.toLowerCase() === 'mr. smee' }),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}
