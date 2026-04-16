import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import { StateWatcherName, ZoneName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { Card } from '../core/card/Card';
import type { Player } from '../core/Player';

export interface CardPutIntoDiscardEntry {
    card: Card;
    owner: Player;
    controller: Player;
}

export type ICardsPutIntoDiscardThisTurn = CardPutIntoDiscardEntry[];

export class CardsPutIntoDiscardThisTurnWatcher extends StateWatcher<ICardsPutIntoDiscardThisTurn> {
    public constructor(
        registrar: StateWatcherRegistrar,
        card: Card
    ) {
        super(StateWatcherName.CardsPutIntoDiscardThisTurn, registrar, card);
    }

    public override getCurrentValue(): ICardsPutIntoDiscardThisTurn {
        return super.getCurrentValue();
    }

    /** Returns entries matching the given filter */
    public getCardsEnteredDiscard(filter: (entry: CardPutIntoDiscardEntry) => boolean): Card[] {
        return this.getCurrentValue()
            .filter(filter)
            .map((entry) => entry.card);
    }

    /** Counts entries matching the given filter */
    public countCardsEnteredDiscard(filter: (entry: CardPutIntoDiscardEntry) => boolean): number {
        return this.getCardsEnteredDiscard(filter).length;
    }

    protected override setupWatcher() {
        this.addUpdater({
            when: {
                onCardMoved: (event) => event.newZone === ZoneName.Discard && event.originalZone !== ZoneName.Discard
            },
            update: (currentState: ICardsPutIntoDiscardThisTurn, event: any) =>
                currentState.concat({
                    card: event.card,
                    owner: event.card.owner,
                    controller: event.card.controller,
                })
        });
    }

    protected override getResetValue(): ICardsPutIntoDiscardThisTurn {
        return [];
    }
}
