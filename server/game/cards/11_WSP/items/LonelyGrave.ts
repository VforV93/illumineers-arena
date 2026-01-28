import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, KeywordName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';

export default class LonelyGrave extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '132_WSP',
            internalName: 'lonely grave',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[HAUNTING PRESENCE] <EXERT>, Banish chosen character of yours — Put the top card of your deck facedown under one of your characters or locations with Boost.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.defeat({ cardTypeFilter: CardType.Character, controller: RelativePlayer.Self })],
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Boost),
                immediateEffect: AbilityHelper.immediateEffects.putCardUnder()
            }
        });
    }
}
