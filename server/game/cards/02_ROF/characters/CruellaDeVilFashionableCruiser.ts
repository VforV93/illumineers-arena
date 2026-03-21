import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NOW GET GOING During your turn, this character gains Evasive.
export default class CruellaDeVilFashionableCruiser extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '144_ROF',
            internalName: 'cruella de vil_fashionable cruiser',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NOW GET GOING] During your turn, this character gains Evasive.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
