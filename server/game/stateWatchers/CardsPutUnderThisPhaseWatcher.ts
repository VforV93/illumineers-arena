import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import { StateWatcherName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { Player } from '../core/Player';
import type { Card } from '../core/card/Card';

export interface CardPutUnderEntry {

    /** The card that was placed under another card */
    card: Card;

    /** The card that received the card underneath it */
    hostCard: Card;

    /** The player who executed the action */
    player: Player;

    /** In-play id of the host card, if available */
    hostInPlayId?: number | null;
}

export type ICardsPutUnderThisPhase = CardPutUnderEntry[];

export class CardsPutUnderThisPhaseWatcher extends StateWatcher<ICardsPutUnderThisPhase> {
    public constructor(
        registrar: StateWatcherRegistrar,
        card: Card
    ) {
        super(StateWatcherName.CardsPutUnderThisPhase, registrar, card);
    }

    /** Returns the list of cards put under another card this phase */
    public override getCurrentValue(): ICardsPutUnderThisPhase {
        return super.getCurrentValue();
    }

    /** Returns the cards placed under another card that match the provided filter */
    public getCardsPutUnder(filter: (entry: CardPutUnderEntry) => boolean): Card[] {
        return this.getCurrentValue()
            .filter(filter)
            .map((entry) => entry.card);
    }

    /** Checks if any card was placed under another card matching the provided filter */
    public someCardPutUnder(filter: (entry: CardPutUnderEntry) => boolean): boolean {
        return this.getCardsPutUnder(filter).length > 0;
    }

    protected override setupWatcher() {
        this.addUpdater({
            when: {
                onPutCardUnder: () => true,
            },
            update: (currentState: ICardsPutUnderThisPhase, event: any) => {
                const hostInPlayId = event.card?.canBeInPlay && event.card.canBeInPlay()
                    ? event.card.inPlayId ?? null
                    : null;

                return currentState.concat({
                    card: event.cardToPutUnder,
                    hostCard: event.card,
                    player: event.player,
                    hostInPlayId,
                });
            }
        });
    }

    protected override getResetValue(): ICardsPutUnderThisPhase {
        return [];
    }
}
