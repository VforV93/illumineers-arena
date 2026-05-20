import { CharacterCard } from '../../../core/card/CharacterCard';
import { EffectName } from '../../../core/Constants';
import { asThunk, OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';
import { Restriction } from '../../../core/ongoingEffect/effectImpl/Restriction';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Bodyguard DO YOUR WORST Opponents must choose this character for actions and abilities if able.
export default class JohnSmithUndauntedProtector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '193_WSP',
            internalName: 'john smith_undaunted protector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DO YOUR WORST] Opponents must choose this character for actions and abilities if able.',
            ongoingEffect: OngoingEffectBuilder.card.static(
                EffectName.MustBeChosen,
                asThunk((game) => new Restriction(game, {
                    type: 'target',
                    restrictedActionCondition: (context, source) =>
                        context.source.owner !== source.owner &&
                        !context.ability?.isAttackAction(),
                }))
            ),
        });
    }
}
