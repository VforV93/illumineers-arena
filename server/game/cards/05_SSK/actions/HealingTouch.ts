// rules_text: Remove up to 4 damage from chosen character. Draw a card.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

export default class HealingTouch extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '26_SSK',
            internalName: 'healing touch',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Remove up to 4 damage from chosen character. Draw a card.',
            targetResolver: {
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 4,
                    maxTargets: 1,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    canChooseNoTargets: true,
                    isRemoving: true,
                })
            },
            then: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw()
            }
        });
    }
}
