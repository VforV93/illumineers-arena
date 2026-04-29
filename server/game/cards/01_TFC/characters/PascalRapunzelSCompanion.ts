import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CAMOUFLAGE While you have another character in play, this character gains Evasive. (Only characters with Evasive can challenge them.)
// flavor_text: A true friend is always there for you, whether you can see them or not.

export default class PascalRapunzelSCompanion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_TFC',
            internalName: 'pascal_rapunzel\'s companion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CAMOUFLAGE] While you have another character in play, this character gains Evasive.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) =>
                context.source.controller.getPlayCharacters({
                    condition: (c) => c !== context.source,
                }).length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
