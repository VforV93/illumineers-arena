// rules_text: Put chosen item or location into its player's inkwell facedown and exerted.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

export default class HideAway extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '163_SSK',
            internalName: 'hide away',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Put chosen item or location into its player\'s inkwell facedown and exerted.',
            targetResolver: {
                cardTypeFilter: [CardType.Item, CardType.Location],
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}
