// rules_text: NATURAL LEADER This character gains Resist +1 for each other Knight character you have in play.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SnowWhiteFairHearted extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '183_SSK',
            internalName: 'snow white_fair-hearted',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NATURAL LEADER] This character gains Resist +1 for each other Knight character you have in play.',
            condition: (context) => context.source.owner.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Knight) }).length > 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword((_card, context) => {
                const knightCount = context.source.owner.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Knight) }).length;
                return { keyword: KeywordName.Resist, amount: knightCount };
            })
        });
    }
}
