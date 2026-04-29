import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

// rules_text: \Falling Rocks\ Whenever this character quests, if you played another character this turn, you may deal 1 damage to chosen character or location.

export default class GoofyDeterminedTraveler extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '189_WIL',
            internalName: 'goofy_determined traveler',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Falling Rocks] Whenever this character quests, if you played another character this turn, you may deal 1 damage to chosen character or location.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () =>
                    this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                        (e) => e.playedBy === context.source.owner && e.card.isCharacter() && e.card !== context.source
                    ).length >= 1,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Deal 1 damage to chosen character or location',
                    canChooseNoCards: true,
                    controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: [CardType.Character, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
