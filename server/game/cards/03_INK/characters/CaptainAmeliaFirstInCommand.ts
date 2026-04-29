import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DISCIPLINE During your turn, this character gains Evasive. (They can challenge characters with Evasive.)
// flavor_text: I've spotted a strange structure on the horizon. Hard to port, helmsman!

export default class CaptainAmeliaFirstInCommand extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '138_INK',
            internalName: 'captain amelia_first in command',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DISCIPLINE] During your turn, this character gains Evasive.',
            condition: (context) => context.source.controller === context.game.actionPhaseActivePlayer,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
