// rules_text: I DON'T HAVE ANY OTHER CHOICE For each opposing character banished in a challenge this turn, you pay 2 less to play this character. Resist +3

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { CharactersDefeatedThisPhaseWatcher } from '../../../stateWatchers/CharactersDefeatedThisPhaseWatcher';

export default class NamaariResoluteDaughter extends CharacterCard {
    private charactersDefeatedWatcher: CharactersDefeatedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '182_SSK',
            internalName: 'namaari_resolute daughter',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersDefeatedWatcher = AbilityHelper.stateWatchers.charactersDefeatedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[I DON\'T HAVE ANY OTHER CHOICE] For each opposing character banished in a challenge this turn, you pay 2 <INK_COST> less to play this character.',
            amount: (_card, player) => {
                const defeated = this.charactersDefeatedWatcher.getDefeatedUnitsControlledByPlayerNew(player.opponent)
                    .filter((entry) => entry.defeatSourceType === DefeatSourceType.Attack);
                return defeated.length * 2;
            },
        });
    }
}
