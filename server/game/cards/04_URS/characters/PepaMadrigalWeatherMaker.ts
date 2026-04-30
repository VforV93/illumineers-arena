import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: IT LOOKS LIKE RAIN When you play this character, you may exert chosen opposing character. That character can't ready at the start of their next turn unless they're at a location.

export default class PepaMadrigalWeatherMaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_URS',
            internalName: 'pepa madrigal_weather maker',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[IT LOOKS LIKE RAIN] When you play this character, you may exert chosen opposing character. That character can\'t ready at the start of their next turn unless they\'re at a location.',
            optional: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.exert((context) => ({ target: context.target })),
                    AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                        title: 'That character can\'t ready at the start of their next turn unless they\'re at a location.',
                        when: {
                            onBeginRound: (_event, ctx) => {
                                return ctx.game.actionPhaseActivePlayer === ctx.ongoingEffect.target[0].owner;
                            }
                        },
                        condition: (ctx) => !ctx.ongoingEffect.target[0].isInAnyLocation(),
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.DoesNotReadyDuringRegroup }),
                        }),
                    })),
                ]),
            },
        });
    }
}
