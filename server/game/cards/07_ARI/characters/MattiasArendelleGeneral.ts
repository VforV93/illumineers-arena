import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: PROUD TO SERVE Your Queen characters gain Ward. (Opponents can't choose them except to challenge.)
// flavor_text: You must move quickly before the trap resets. Go!

export default class MattiasArendelleGeneral extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '155_ARI',
            internalName: 'mattias_arendelle general',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PROUD TO SERVE] Your Queen characters gain Ward.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Queen),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({
                keyword: KeywordName.Ward
            })
        });
    }
}
