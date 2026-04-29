import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS IS MY KINGDOM When you play this character, exert chosen opposing character with 3 or less. Choose one of your characters and ready them. They can't quest for the rest of this turn.
// flavor_text: This time, nothing, not even Basil, can stand in my way!

export default class RatiganVeryLargeMouse extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '121_ROF',
            internalName: 'ratigan_very large mouse',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[THIS IS MY KINGDOM] When you play this character, exert chosen opposing character with 3 or less strength. Choose one of your characters and ready them. They can\'t quest for the rest of this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 3,
                immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({ target: context.target })),
            },
            then: (context) => ({
                title: 'Choose one of your characters and ready them. They can\'t quest for the rest of this turn.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.ready((ctx) => ({ target: ctx.target })),
                        AbilityHelper.immediateEffects.forThisTurnCardEffect((ctx) => ({
                            target: ctx.target,
                            effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                        })),
                    ]),
                },
            }),
        });
    }
}
