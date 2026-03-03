// rules_text: BOON OF RESILIENCE While one of your Knight characters is at a location, that character gains Resist +2. BURST OF SPEED During your turn, this character gains Evasive.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GrumpySkepticalKnight extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '186_SSK',
            internalName: 'grumpy_skeptical knight',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BOON OF RESILIENCE] While one of your Knight characters is at a location, that character gains Resist +2.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Knight) &&
                card.isInAnyLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 })
        });

        registrar.addConstantAbility({
            title: '[BURST OF SPEED] During your turn, this character gains Evasive.',
            condition: (context) => context.game.actionPhaseActivePlayer === context.source.owner,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
        });
    }
}
