import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import type { CardType, PlayType } from '../core/Constants';
import { StateWatcherName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { Player } from '../core/Player';
import type { Card } from '../core/card/Card';
import type { IInPlayCard } from '../core/card/baseClasses/InPlayCard';
import type { IPlayableCard } from '../core/card/baseClasses/PlayableCard';

export interface PlayedCardEntry {
    card: IPlayableCard;

    /** The play type extracted from the play event (serialisable string enum, not the raw event). */
    playType: PlayType | null;

    /** Characters that sang this song (Sing / Sing-Together only). Card refs are serialised to
     *  { __goId } markers by StateWatcherRegistrar, so snapshot rollback preserves them. */
    singers: Card[];
    inPlayId?: number;
    playedBy: Player;
    parentCard?: IInPlayCard;
    parentCardInPlayId?: number;
    hasWhenDefeatedAbilities?: boolean;
    playedAsType: CardType;
}

export type ICardsPlayedThisPhase = PlayedCardEntry[];

export class CardsPlayedThisPhaseWatcher extends StateWatcher<PlayedCardEntry[]> {
    public constructor(registrar: StateWatcherRegistrar) {
        super(StateWatcherName.CardsPlayedThisPhase, registrar);
    }

    /**
     * Returns an array of {@link PlayedCardEntry} objects representing every card played
     * in this phase so far and the player who played that card
     */
    public override getCurrentValue(): ICardsPlayedThisPhase {
        return super.getCurrentValue();
    }

    /** Filters the list of played cards in the state and returns the cards that match */
    public getCardsPlayed(filter: (entry: PlayedCardEntry) => boolean): Card[] {
        return this.getCurrentValue()
            .filter(filter)
            .map((entry) => entry.card);
    }

    /** Check the list of played cards in the state if we found cards that match filters */
    public someCardPlayed(filter: (entry: PlayedCardEntry) => boolean): boolean {
        return this.getCardsPlayed(filter).length > 0;
    }

    protected override setupWatcher() {
        // on card played, add the card to the player's list of cards played this phase
        this.addUpdater({
            when: {
                onCardPlayed: () => true,
            },
            update: (currentState: ICardsPlayedThisPhase, event: any) => {
                // Only access parentCard if the card is a character card and is shifted
                const isShifted = event.card.isCharacter && event.card.isCharacter() && event.card.isShifted && event.card.isShifted();
                const parentCard = isShifted ? event.card.parentCard : null;
                const parentCardInPlayId = isShifted && parentCard?.canBeInPlay() ? parentCard.inPlayId : null;

                const singers: Card[] = Array.isArray(event.singers) ? event.singers
                    : Array.isArray(event.additionalContext?.singers) ? event.additionalContext.singers
                        : [];

                return currentState.concat({
                    card: event.card,
                    playType: (event.playType ?? event.additionalContext?.playType ?? null) as PlayType | null,
                    singers,
                    parentCard: parentCard,
                    parentCardInPlayId: parentCardInPlayId,
                    inPlayId: event.card.inPlayId ?? null,
                    playedBy: event.player,
                    hasWhenDefeatedAbilities: event.card.canBeInPlay() && event.card.getTriggeredAbilities().some((ability) => ability.isWhenDefeated),
                    playedAsType: event.card.type,
                });
            }
        });
    }

    protected override getResetValue(): ICardsPlayedThisPhase {
        return [];
    }
}
