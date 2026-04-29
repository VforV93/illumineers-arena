import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

// rules_text: STOLEN AWAY At the end of your turn, if you didn't play a song this turn, banish this character.
// flavor_text: You'll miss her when she's gone.

export default class GoldenHarpEnchanterOfTheLand extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '11_URS',
            internalName: 'golden harp_enchanter of the land',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[STOLEN AWAY] At the end of your turn, if you didn\'t play a song this turn, banish this character.',
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => !this.cardsPlayedThisPhaseWatcher.getCurrentValue().some(
                    (entry) =>
                        entry.card.isSong() &&
                        entry.card.controller === context.source.controller &&
                        (entry.playEvent.playType === PlayType.PlayFromHand ||
                          entry.playEvent.playType === PlayType.PlayFromHandSing ||
                          entry.playEvent.playType === PlayType.PlayFromHandSingTogether)
                ),
                onTrue: AbilityHelper.immediateEffects.defeat((ctx) => ({ target: ctx.source })),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
