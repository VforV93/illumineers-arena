import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TreasureMountainAzuriteSeaIsland extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '203_AZS',
            internalName: 'treasure mountain_azurite sea island',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SECRET WEAPON] At the start of your turn, deal damage to chosen character or location equal to the number of characters here.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            targetResolver: {
                zoneFilter: WildcardZoneName.AnyAttackable,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: context.source.charactersIn.length,
                })),
            },
        });
    }
}
