import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WELL-READ Whenever this character quests, if you've played a character with cost 5 or more this turn, put the top card of your deck into your inkwell facedown and exerted.

export default class IchabodCraneBookishSchoolmaster extends CharacterCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '148_WHI',
            internalName: 'ichabod crane_bookish schoolmaster',
        };
    }

    protected override setupStateWatchers (registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WELL-READ] Whenever this character quests, if you\'ve played a character with cost 5 or more this turn, put the top card of your deck into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) =>
                    this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                        (entry) =>
                            entry.playedBy === context.source.owner &&
                            entry.card.isCharacter() &&
                            entry.card.hasCost() &&
                            entry.card.cost >= 5
                    ).length > 0,
                onTrue: AbilityHelper.immediateEffects.inkCard((context) => ({
                    target: context.player.getTopCardOfDeck()
                })),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
