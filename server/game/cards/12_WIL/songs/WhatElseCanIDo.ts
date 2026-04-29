import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { KeywordName, PlayType } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Look at the top 2 cards of your deck. Put one into your hand and the other into your inkwell facedown and exerted. If a character sang this song, your characters gain <Ward> until the start of your next turn.

export default class WhatElseCanIDo extends SongCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '163_WIL',
            internalName: 'what else can i do?',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 2 cards of your deck. Put one into your hand and the other into your inkwell facedown and exerted. If a character sang this song, your characters gain Ward until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const wasSungByCharacter = this.cardsPlayedThisPhaseWatcher.getCurrentValue().some(
                    (entry) =>
                        entry.card === context.source &&
                        (entry.playEvent.playType === PlayType.PlayFromHandSing ||
                          entry.playEvent.playType === PlayType.PlayFromHandSingTogether)
                );
                return [
                    AbilityHelper.immediateEffects.deckSearch({
                        searchCount: 2,
                        selectCount: 1,
                        selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                        remainingCardsImmediateEffect: AbilityHelper.immediateEffects.inkCard(),
                    }),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () => wasSungByCharacter,
                        onTrue: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                            target: ctx.player.getPlayCharacters(),
                            targetPlayer: ctx.player,
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward }),
                        })),
                        onFalse: AbilityHelper.immediateEffects.noAction(),
                    }),
                ];
            }),
        });
    }
}
