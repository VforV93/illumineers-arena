import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Burning Curiosity\ Whenever this character quests, if you played another character this turn, each opponent chooses and discards a card.
// flavor_text: In the wilderness of Lorcana, a little luck goes a long way.

export default class DonaldDuckDistractedTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '84_WIL',
            internalName: 'donald duck_distracted traveler',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Burning Curiosity] Whenever this character quests, if you played another character this turn, each opponent chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                    (entry) => entry.playedBy === context.source.owner && entry.card.isCharacter() && entry.card !== context.source
                ).length > 0,
                onTrue: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player.opponent,
                    amount: 1,
                })),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
