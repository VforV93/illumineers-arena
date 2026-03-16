import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { DamageThisPhaseWatcher } from '../../../stateWatchers/DamageThisPhaseWatcher';


// rules_text: THE PRICE OF POWER <EXERT> — If one of your characters was damaged this turn, gain 1 lore.
// flavor_text: Just look at it, filled with power for its owner. —Madame Medusa

export default class DevilSEyeDiamond extends ItemCard {
    private damageThisPhaseWatcher: DamageThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '152_ARI',
            internalName: 'devil\'s eye diamond',
        };
    }

    protected override setupStateWatchers (registrar: StateWatcherRegistrar): void {
        // Reuse the shared "characters damaged this turn" watcher
        this.damageThisPhaseWatcher = AbilityHelper.stateWatchers.damageThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[THE PRICE OF POWER] <EXERT> — If one of your characters was damaged this turn, gain 1 lore.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) =>
                    this.damageThisPhaseWatcher.someCharactersDamagedThisTurn(context.player),
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 1,
                    type: GainLoreType.Other
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
