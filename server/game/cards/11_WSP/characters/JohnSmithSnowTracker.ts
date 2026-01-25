import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { GainLoreType } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { AttacksThisPhaseWatcher } from '../../../stateWatchers/AttacksThisPhaseWatchers';

export default class JohnSmithSnowTracker extends CharacterCard {
    private attacksThisPhaseWatcher: AttacksThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '15_WSP',
            internalName: 'john smith_snow tracker'
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.attacksThisPhaseWatcher = AbilityHelper.stateWatchers.attacksThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[FOLLOW THE TRACKS] At the end of your turn, if this character is exerted and none of your characters challenged this turn, gain 1 <LORE>.',
            when: {
                onRoundEnded: (event, context) => {
                    return context.game.actionPhaseActivePlayer === context.source.owner;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.source.exerted && this.attacksThisPhaseWatcher.getAttackers((entry) => entry.attackingPlayer === context.source.owner).length === 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
