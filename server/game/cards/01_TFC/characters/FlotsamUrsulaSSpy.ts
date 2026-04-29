import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) DEXTEROUS LUNGE Your characters named Jetsam gain Rush.
// flavor_text: We know someone who can help you. . . for a price.

export default class FlotsamUrsulaSSpy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '43_TFC',
            internalName: 'flotsam_ursula\'s spy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DEXTEROUS LUNGE] Your characters named Jetsam gain Rush.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Jetsam'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Rush),
        });
    }
}
