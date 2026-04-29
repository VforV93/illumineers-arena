import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return chosen character of yours to your hand to return another chosen character to their player's hand.
// flavor_text: Are you ready for some bouncing? —Tigger

export default class Bounce extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '97_ROF',
            internalName: 'bounce',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return chosen character of yours to your hand to return another chosen character to their player\'s hand.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            then: {
                title: 'Return another chosen character to their player\'s hand.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
            },
        });
    }
}
