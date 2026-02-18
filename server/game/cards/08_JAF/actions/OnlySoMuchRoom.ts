import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return chosen character with 2 or less to their player's hand. Return a character card from your discard to your hand.
export default class OnlySoMuchRoom extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '41_JAF',
            internalName: 'only so much room',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return chosen character with cost 2 or less to their player\'s hand. Return a character card from your discard to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.hasCost() && card.cost <= 2,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
                AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Discard,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
            ]),
        });
    }
}

