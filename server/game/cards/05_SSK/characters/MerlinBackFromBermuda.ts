// rules_text: LONG LIVE THE KING! Your characters named Arthur gain Resist +1.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MerlinBackFromBermuda extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '142_SSK',
            internalName: 'merlin_back from bermuda',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LONG LIVE THE KING!] Your characters named Arthur gain Resist +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.title.toLowerCase() === 'arthur',
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
        });
    }
}
