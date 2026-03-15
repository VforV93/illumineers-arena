import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) GET 'EM! Your other characters named Stabbington Brother gain Rush.

export default class StabbingtonBrotherWithoutAPatch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_ARI',
            internalName: 'stabbington brother_without a patch',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[GET \'EM!] Your other characters named Stabbington Brother gain Rush.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card !== context.source &&
                card.isCharacter() &&
                card.title.toLowerCase().includes('stabbington brother'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({
                keyword: KeywordName.Rush
            })
        });
    }
}
