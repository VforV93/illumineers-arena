import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { AttacksThisPhaseWatcher } from '../../../stateWatchers/AttacksThisPhaseWatchers';

// rules_text: Bodyguard.
// PROTECTIVE PRESENCE Each turn, only one character can challenge.

export default class PrinceCharmingProtectorOfTheRealm extends CharacterCard {
    private attacksThisPhaseWatcher: AttacksThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '189_WHI',
            internalName: 'prince charming_protector of the realm',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.attacksThisPhaseWatcher = AbilityHelper.stateWatchers.attacksThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PROTECTIVE PRESENCE] Each turn, only one character can challenge.',
            condition: () => this.attacksThisPhaseWatcher.getCurrentValue().length > 0,
            targetController: WildcardRelativePlayer.Any,
            ongoingEffect: AbilityHelper.ongoingEffects.playerCannot({ cannot: AbilityRestriction.Attack })
        });
    }
}
