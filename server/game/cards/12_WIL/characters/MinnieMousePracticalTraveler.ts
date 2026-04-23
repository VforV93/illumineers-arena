import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

// rules_text: \Discerning Eye\ Whenever this character quests, if you played another character this turn, gain 1 lore.
// flavor_text: "I found a shortcut just over the ridge. We'll be at the oasis in no time!"

export default class MinnieMousePracticalTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '159_WIL',
            internalName: 'minnie mouse_practical traveler',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Discerning Eye] Whenever this character quests, if you played another character this turn, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                        (entry) =>
                            entry.playedBy === context.source.owner &&
                            entry.card.isCharacter() &&
                            entry.card !== context.source
                    ).length > 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
