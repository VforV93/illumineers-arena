import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';

// rules_text: If an opposing character was banished in a challenge this turn, draw 2 cards.
// flavor_text: "I didn't plant the vine! It was the Nine, the Nine!" —Three of Spades

export default class CardAdvantage extends ActionCard {
    private charactersDefeatedThisPhaseWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '198_WIL',
            internalName: 'card advantage',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'If an opposing character was banished in a challenge this turn, draw 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) =>
                    this.charactersDefeatedThisPhaseWatcher.someUnitDefeatedThisPhase(
                        (entry) => entry.defeatSourceType === DefeatSourceType.Attack && entry.controlledBy !== context.player
                    ),
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 2 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
