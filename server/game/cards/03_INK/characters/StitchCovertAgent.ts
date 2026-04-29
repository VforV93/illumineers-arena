import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) HIDE While this character is at a location, he gains Ward. (Opponents can't choose them except to challenge.)
// flavor_text: For such a flashy dresser, he sure is hard to spot.

export default class StitchCovertAgent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '89_INK',
            internalName: 'stitch_covert agent',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HIDE] While this character is at a location, he gains Ward.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });
    }
}
