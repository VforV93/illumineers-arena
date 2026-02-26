// rules_text: ETERNAL WINTER When you play this location, choose an exerted character. While this location is in play, that character can't ready at the start of their turn.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityRestriction, CardType, Duration, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class ElsasIcePalacePlaceOfSolitude extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '67_SSK',
            internalName: 'elsa\'s ice palace_place of solitude',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ETERNAL WINTER] When you play this location, choose an exerted character. While this location is in play, that character can\'t ready at the start of their turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffect((context) => ({
                    target: context.target,
                    duration: Duration.WhileSourceInPlay,
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                    })
                }))
            }
        });
    }
}
