import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: POWER CLEAN When you play this character, if you have a Sorcerer character in play, you may exert chosen opposing character. They can't ready at the start of their next turn.
// flavor_text: Super-smooth tidiness.

export default class MagicBroomDancingDuster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '44_INK',
            internalName: 'magic broom_dancing duster',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[POWER CLEAN] When you play this character, if you have a Sorcerer character in play, you may exert chosen opposing character. They can\'t ready at the start of their next turn.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.controller.hasSomePlayCharacter({
                    condition: (card) => card.hasSomeSubtype(Subtype.Sorcerer),
                }),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.exert((ctx) => ({ target: ctx.target })),
                        AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                            target: ctx.target,
                            targetPlayer: ctx.source.controller,
                            effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.DoesNotReadyDuringRegroup }),
                        })),
                    ]),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
