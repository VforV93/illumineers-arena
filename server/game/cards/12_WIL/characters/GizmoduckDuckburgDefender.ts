import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Resist> +1 (Damage dealt to this character is reduced by 1.) \Fail-Safe\ While you have no cards in your hand, opponents can't play actions with cost 4 or more.

export default class GizmoduckDuckburgDefender extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '193_WIL',
            internalName: 'gizmoduck_duckburg defender',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Fail-Safe] While you have no cards in your hand, opponents can\'t play actions with cost 4 or more.',
            condition: (context) => context.source.controller.hand.length === 0,
            targetController: RelativePlayer.Opponent,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot({
                cannot: AbilityRestriction.PlayAction,
                restrictedActionCondition: (context) =>
                    context.source.hasCost() && context.source.cost >= 4,
            }),
        });
    }
}
