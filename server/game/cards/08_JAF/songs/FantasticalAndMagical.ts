import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { GainLoreType, PlayType } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class FantasticalAndMagical extends SongCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '79_JAF',
            internalName: 'fantastical and magical',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'For each character that sang this song, draw a card and gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                // Find this song in the cards played this phase to get the singers
                const playedEntry = this.cardsPlayedThisPhaseWatcher.getCurrentValue().find(
                    (entry) => entry.card === context.source && entry.playEvent.playType === PlayType.PlayFromHandSingTogether
                );

                // Get the singers from the play event (set in PlayActionAction.moveEventToDiscard from context.targets.cost)
                const singers = playedEntry?.playEvent?.singers ?? [];
                const singersCount = Array.isArray(singers) ? singers.length : 0;
                return [
                    AbilityHelper.immediateEffects.draw({ target: context.player, amount: singersCount }),
                    AbilityHelper.immediateEffects.gainLore({ loreAmount: singersCount, type: GainLoreType.Other })
                ];
            })
        });
    }
}
