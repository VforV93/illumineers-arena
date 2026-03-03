// rules_text: PHENOMENAL SHOWMAN While this character is exerted, opposing characters can't ready at the start of their turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GenieMainAttraction extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '49_SSK',
            internalName: 'genie_main attraction',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PHENOMENAL SHOWMAN] While this character is exerted, opposing characters can\'t ready at the start of their turn.',
            condition: (context) => context.source.exerted === true,
            targetController: RelativePlayer.Opponent,
            ongoingEffect: AbilityHelper.ongoingEffects.setMaxCharactersToReadyDuringRegroup(0),
        });
    }
}
