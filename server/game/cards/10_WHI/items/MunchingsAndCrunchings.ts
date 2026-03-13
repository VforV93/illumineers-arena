import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MunchingsAndCrunchings extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '33_WHI',
            internalName: 'munchings and crunchings',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[WHAT A JUICY APPLE] <EXERT> — Remove up to 2 damage from chosen character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                    amountToDistribute: 2,
                    canChooseNoTargets: true,
                    isRemoving: true,
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Character
                })
            }
        });

        registrar.addDecreaseCostAbility({
            title: '[COME ON OUT] You pay 1 less to play characters named Gurgi.',
            condition: (context) => context.source.isCharacter() && context.source.title?.toLowerCase() === 'gurgi',
            amount: 1
        });
    }
}
