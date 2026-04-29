import { CharacterCard } from '../../../core/card/CharacterCard';
import AbilityHelper from '../../../AbilityHelper';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';


// rules_text: \Added Traction\ If one of your Toy characters was banished this turn, you pay 2 {I} less to play this character.
// flavor_text: "I made it cooler. Who cares about some dumb hopping frog, when it can have wheels?" —Sid

export default class WindUpFrogSidSToy extends CharacterCard {
    private charactersDefeatedThisPhaseWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '112_WIL',
            internalName: 'wind-up frog_sid\'s toy',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[Added Traction] If one of your Toy characters was banished this turn, you pay 2 <INK_COST> less to play this character.',
            amount: 2,
            condition: (context) =>
                this.charactersDefeatedThisPhaseWatcher?.someUnitDefeatedThisPhase(
                    (entry) => entry.controlledBy === context.player && entry.character.hasSomeSubtype(Subtype.Toy)
                ) ?? false,
        });
    }
}
