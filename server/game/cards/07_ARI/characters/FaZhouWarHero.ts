import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { AttacksThisPhaseWatcher } from '../../../stateWatchers/AttacksThisPhaseWatchers';

// rules_text: TRAINING EXERCISES Whenever one of your characters challenges another character, if it's the second challenge this turn, gain 3 lore.
// flavor_text: Every trap you disarm, every test you pass, honors us all. Well done.

export default class FaZhouWarHero extends CharacterCard {
    private attacksThisPhaseWatcher: AttacksThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '188_ARI',
            internalName: 'fa zhou_war hero',
        };
    }

    protected override setupStateWatchers (registrar: StateWatcherRegistrar): void {
        this.attacksThisPhaseWatcher = AbilityHelper.stateWatchers.attacksThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TRAINING EXERCISES] Whenever one of your characters challenges another character, if it\'s the second challenge this turn, gain 3 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.getAllTargets()?.some((target) => target.isCharacter()) &&
                    this.attacksThisPhaseWatcher.getAttackers((entry) => entry.attackingPlayer === context.source.owner && entry.targets.some((t) => t.isCharacter())).length === 2,
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 3,
                type: GainLoreType.Other
            })
        });
    }
}
