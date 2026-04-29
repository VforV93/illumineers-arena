import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THEY'LL NEVER SEE IT COMING! During your turn, this character gains Evasive. (They can challenge characters with Evasive.)
// flavor_text: Nobody tells Flintheart Glomgold what to do!

export default class FlintheartGlomgoldLoneCheater extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '140_INK',
            internalName: 'flintheart glomgold_lone cheater',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[THEY\'LL NEVER SEE IT COMING!] During your turn, this character gains Evasive.',
            condition: (context) => context.source.controller === context.game.actionPhaseActivePlayer,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
