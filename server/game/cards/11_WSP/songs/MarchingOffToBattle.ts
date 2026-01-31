import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MarchingOffToBattle extends SongCard {
    private charactersDefeatedThisPhaseWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '129_WSP',
            internalName: 'marching off to battle',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'If a character was banished this turn, draw 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: () => this.charactersDefeatedThisPhaseWatcher.getCurrentValue().length > 0,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 2 }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
