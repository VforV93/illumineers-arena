import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: TO WONDERLAND Banish this item — Return chosen character of yours to your hand.
// flavor_text: Alice: I just wanted to ask you which way I ought to go. Cheshire Cat: Well, that depends on where you want to get to.

export default class PerplexingSignposts extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '67_ROF',
            internalName: 'perplexing signposts',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[TO WONDERLAND] Banish this item — Return chosen character of yours to your hand.',
            cost: [AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
