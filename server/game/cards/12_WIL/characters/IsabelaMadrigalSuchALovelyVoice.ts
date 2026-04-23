import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CharactersHealedThisPhaseWatcher } from '../../../stateWatchers/CharactersHealedThisPhaseWatcher';

// rules_text: <Singer> 5 (This character counts as cost 5 to sing songs.) \New Motif\ When you play this character, if you removed 1 or more damage from one of your characters this turn, gain 1 lore.

export default class IsabelaMadrigalSuchALovelyVoice extends CharacterCard {
    private charactersHealedThisPhaseWatcher: CharactersHealedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '207_WIL',
            internalName: 'isabela madrigal_such a lovely voice',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.charactersHealedThisPhaseWatcher = AbilityHelper.stateWatchers.charactersHealedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[New Motif] When you play this character, if you removed 1 or more damage from one of your characters this turn, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.charactersHealedThisPhaseWatcher.playerHealedACharacter(context.player),
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
