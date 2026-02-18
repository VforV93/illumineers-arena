import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HARD SHELL While this character is exerted, he gains Resist +1.
export default class TobyTurtleWaryFriend extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '190_JAF',
            internalName: 'toby turtle_wary friend',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HARD SHELL] While this character is exerted, he gains Resist +1.',
            condition: (context) => context.source.exerted,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}
