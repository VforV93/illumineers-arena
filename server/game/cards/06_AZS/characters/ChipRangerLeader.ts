import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ChipRangerLeader extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '12_AZS',
            internalName: 'chip_ranger leader',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[THE VALUE OF FRIENDSHIP] While you have a character named Dale in play, this character gains Support.',
            condition: (context) => context.player.hasSomePlayCharacter({ condition: (card) => card.title.toLowerCase() === 'dale' }),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Support),
        });
    }
}
