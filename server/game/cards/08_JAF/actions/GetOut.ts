import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish chosen character, then return an item card from your discard to your hand.
export default class GetOut extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '148_JAF',
            internalName: 'get out!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen character, then return an item card from your discard to your hand.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
            then: () => ({
                title: 'Return an item card from your discard to your hand.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Item,
                    zoneFilter: ZoneName.Discard,
                    controller: RelativePlayer.Self,
                    immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
                }),
            }),
        });
    }
}
