import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return chosen damaged character to their player's hand.
// flavor_text: Alice! Will you kindly pay attention and recite your lesson? —Alice's sister

export default class WakeUpAlice extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '116_ARI',
            internalName: 'wake up, alice!',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return chosen damaged character to their player\'s hand.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
