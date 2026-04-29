import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Resist +2 (Damage dealt to this character is reduced by 2.) WHAT YOU GIVE IS WHAT YOU GET While this character is exerted and you have no cards in your hand, opponents can't play actions.

export default class TianaCelebratingPrincess extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '196_ROF',
            internalName: 'tiana_celebrating princess',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[WHAT YOU GIVE IS WHAT YOU GET] While this character is exerted and you have no cards in your hand, opponents can\'t play actions.',
            condition: (context) =>
                context.source.exerted &&
                context.source.controller.hand.length === 0,
            targetController: RelativePlayer.Opponent,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot({
                cannot: AbilityRestriction.PlayAction,
            }),
        });
    }
}
