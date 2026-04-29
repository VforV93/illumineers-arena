import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) Evasive (Only characters with Evasive can challenge this character.) FLY, OF COURSE! Your other characters with Evasive gain Rush.

export default class PeterPanShadowFinder extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '54_URS',
            internalName: 'peter pan_shadow finder',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FLY, OF COURSE!] Your other characters with Evasive gain Rush.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card !== context.source &&
                card.hasSomeKeyword(KeywordName.Evasive),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Rush),
        });
    }
}
