// rules_text: ON YOUR MARKS! Once per turn, you may <EXERT> chosen character here and deal them 1 damage to move them to another location for free.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SugarRushSpeedwayStartingLine extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '135_SSK',
            internalName: 'sugar rush speedway_starting line',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[ON YOUR MARKS!] Once per turn, you may <EXERT> chosen character here and deal them 1 damage to move them to another location for free.',
            limit: this.game.abilityLimit.perRound(1),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card.isCharacter() && card.isInLocation(context.source),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.exert(),
                    AbilityHelper.immediateEffects.damage({ amount: 1 }),
                ]),
            },
            then: (thenContext) => ({
                title: 'Move the character to another location for free.',
                targetResolver: {
                    cardTypeFilter: CardType.Location,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Location,
                    cardCondition: (location, context) => location !== context.source && location.isLocation(),
                    immediateEffect: AbilityHelper.immediateEffects.moveToLocation({
                        ignoreMoveCost: true,
                        charactersToMove: thenContext.target,
                    }),
                },
            }),
        });
    }
}
