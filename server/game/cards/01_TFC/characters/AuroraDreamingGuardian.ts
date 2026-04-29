import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AuroraDreamingGuardian extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '139_TFC',
            internalName: 'aurora_dreaming guardian',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PROTECTIVE EMBRACE] Your other characters gain Ward.',
            matchTarget: (card, context) =>
                card.isCharacter() && card.controller === context.source.controller && card !== context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward }),
        });
    }
}
