import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, ZoneName } from '../../../core/Constants';
import type { AttacksThisPhaseWatcher } from '../../../stateWatchers/AttacksThisPhaseWatchers';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';

// rules_text: Banish chosen character who was challenged this turn.
// flavor_text: Let's finish this, binturi. —Namaari

export default class LastStand extends ActionCard {
    private attacksWatcher: AttacksThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '29_ROF',
            internalName: 'last stand',
        };
    }

    public override setupStateWatchers(registrar: StateWatcherRegistrar) {
        this.attacksWatcher = AbilityHelper.stateWatchers.attacksThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Banish chosen character who was challenged this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) =>
                    this.attacksWatcher.getCurrentValue().some((entry) =>
                        entry.targets.some((t) => t === card)
                    ),
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
