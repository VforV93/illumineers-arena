import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: HEALING AURA During your turn, whenever a card is put into your inkwell, you may remove up to 2 damage from chosen character.
// flavor_text: Martin smiled as the coil snapped into place and he felt a surge of healing energy.

export default class AmberCoil extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '41_ARI',
            internalName: 'amber coil',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[HEALING AURA] During your turn, whenever a card is put into your inkwell, you may remove up to 2 damage from chosen character.',
            optional: true,
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.source.owner &&
                    context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                isRemoving: true
            })
        });
    }
}
