import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Healing Home\ Whenever a character quests while here, you may remove up to 2 damage from them. Then, you may remove up to 2 damage from this location.

export default class CasaMadrigalCourtyard extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '170_WIL',
            internalName: 'casa madrigal_courtyard',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[Healing Home] Whenever a character quests while here, you may remove up to 2 damage from them. Then, you may remove up to 2 damage from this location.',
            when: {
                onQuest: (event, context) =>
                    event.card?.isCharacter() &&
                    event.card.isInLocation(context.source) &&
                    context.source.owner === context.player,
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((ctx) => ({
                amountToDistribute: 2,
                canDistributeLess: true,
                canChooseNoTargets: true,
                maxTargets: 1,
                isRemoving: true,
                cardTypeFilter: CardType.Character,
                cardCondition: (card) => card === ctx.event.card,
            })),
            then: (context) => ({
                title: 'Remove up to 2 damage from this location.',
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((ctx) => ({
                    amountToDistribute: 2,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    maxTargets: 1,
                    isRemoving: true,
                    cardTypeFilter: CardType.Location,
                    zoneFilter: ZoneName.Location,
                    cardCondition: (card) => card === context.source,
                })),
            }),
        });
    }
}
