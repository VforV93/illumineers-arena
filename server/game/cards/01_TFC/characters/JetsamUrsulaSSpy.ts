import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) SINISTER SLITHER Your characters named Flotsam gain Evasive.
// flavor_text: We can help you get anything you want.. . .

export default class JetsamUrsulaSSpy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '46_TFC',
            internalName: 'jetsam_ursula\'s spy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[SINISTER SLITHER] Your characters named Flotsam gain Evasive.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Flotsam'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
