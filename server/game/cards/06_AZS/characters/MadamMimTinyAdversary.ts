import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MadamMimTinyAdversary extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '37_AZS',
            internalName: 'madam mim_tiny adversary'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ZIM ZABBERIM BIM] Your other characters gain Challenger +1.',
            matchTarget: (card, context) => card.owner === context.source.owner && card !== context.source && card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 })
        });
    }
}
