import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Not a Flying Toy\ This character can't gain <Evasive>.
// flavor_text: "Star Command, the foliage on this planet is uniquely disarming."

export default class BuzzLightyearGrounded extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_ATV',
            internalName: 'buzz lightyear_grounded',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Not a Flying Toy] This character can\'t gain Evasive.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.loseKeyword(KeywordName.Evasive),
        });
    }
}
