import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { DamageThisPhaseWatcher } from '../../../stateWatchers/DamageThisPhaseWatcher';


// rules_text: PREDATORY INSTINCT You can't play this character unless an opposing character was damaged this turn.
// flavor_text: Flint's secret trove was never found, but stories have persisted that it remains hidden.. . —Narrator

export default class NathanielFlintNotoriousPirate extends CharacterCard {
    private damageThisPhaseWatcher: DamageThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '196_JAF',
            internalName: 'nathaniel flint_notorious pirate',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.damageThisPhaseWatcher = AbilityHelper.stateWatchers.damageThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addPlayRestrictionAbility({
            title: 'You can\'t play this character unless an opposing character was damaged this turn',
            restrictedActionCondition: (context, card) => !this.damageThisPhaseWatcher.someCharactersDamagedThisTurn(context.player.opponent)
            // context.source !== card // Ensures it cannot be played by other card effects
        });
    }
}
