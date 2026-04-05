import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PeterPanSShadowNotSewnOn extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '55_ROF',
            internalName: 'peter pan\'s shadow_not sewn on',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[TIPTOE] Your other characters with Rush gain Evasive.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card !== context.source &&
                card.controller === context.source.controller &&
                card.hasSomeKeyword(KeywordName.Rush),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
        });
    }
}
