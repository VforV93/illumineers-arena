import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { DamageThisPhaseWatcher } from '../../../stateWatchers/DamageThisPhaseWatcher';

// rules_text: SPITEFUL During your turn, when this character is banished, if one of your characters was damaged this turn, gain 2 lore.
export default class BrutusFearsomeCrocodile extends CharacterCard {
    private damageThisPhaseWatcher: DamageThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '125_JAF',
            internalName: 'brutus_fearsome crocodile',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.damageThisPhaseWatcher = AbilityHelper.stateWatchers.damageThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[SPITEFUL] During your turn, when this character is banished, if one of your characters was damaged this turn, gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    this.damageThisPhaseWatcher.someCharactersDamagedThisTurn(context.player),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
