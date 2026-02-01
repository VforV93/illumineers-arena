import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, StandardTriggeredAbilityType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { AttacksThisPhaseWatcher } from '../../../stateWatchers/AttacksThisPhaseWatchers';

export default class PocahontasPeacekeeper extends CharacterCard {
    private attacksThisPhaseWatcher: AttacksThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '22_WSP',
            internalName: 'pocahontas_peacekeeper'
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.attacksThisPhaseWatcher = AbilityHelper.stateWatchers.attacksThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[CALMING WORDS] When you play this character, if you used Shift to play her and none of your characters challenged this turn, characters can\'t challenge until the start of your next turn.',
            when: {
                [StandardTriggeredAbilityType.WhenPlayedUsingShift]: true
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => !this.attacksThisPhaseWatcher.someUnitAttackedControlledByPlayer({ controller: context.source.owner }),
                onTrue: AbilityHelper.immediateEffects.playerLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.game.getPlayers(),
                    effect: AbilityHelper.ongoingEffects.playerCannot({ cannot: AbilityRestriction.Attack })
                })),
                onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            })
        });
    }
}
