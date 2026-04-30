import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU BETTER TALK FAST Your other Villain characters gain Support. (Whenever they quest, you may add their to another chosen character's this turn.)
// flavor_text: You can find villainy in the most unexpected places.

export default class DangHuTalonChief extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '142_URS',
            internalName: 'dang hu_talon chief',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YOU BETTER TALK FAST] Your other Villain characters gain Support.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card !== context.source &&
                card.hasSomeSubtype(Subtype.Villain),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Support),
        });
    }
}
