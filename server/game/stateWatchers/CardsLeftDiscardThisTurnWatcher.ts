import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import { StateWatcherName, ZoneName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { Card } from '../core/card/Card';
import type { Player } from '../core/Player';

export interface CardLeftDiscardEntry {
    card: Card;
    owner: Player;
    controller: Player;
}

export type ICardsLeftDiscardThisTurn = CardLeftDiscardEntry[];

export class CardsLeftDiscardThisTurnWatcher extends StateWatcher<ICardsLeftDiscardThisTurn> {
    public constructor(
        registrar: StateWatcherRegistrar,
        card: Card
    ) {
        super(StateWatcherName.CardsLeftDiscardThisTurn, registrar, card);
    }

    public override getCurrentValue(): ICardsLeftDiscardThisTurn {
        return super.getCurrentValue();
    }

    public someCardLeftDiscard(): boolean {
        return this.getCurrentValue().length > 0;
    }

    protected override setupWatcher() {
        // // Reset each turn to align with "this turn" checks.
        // this.addUpdater({
        //     when: {
        //         onTurnStarted: () => true,
        //     },
        //     update: () => []
        // });

        this.addUpdater({
            when: {
                onCardMoved: (event) => event.originalZone === ZoneName.Discard && event.newZone !== ZoneName.Discard
            },
            update: (currentState: ICardsLeftDiscardThisTurn, event: any) =>
                currentState.concat({
                    card: event.card,
                    owner: event.card.owner,
                    controller: event.card.controller
                })
        });
    }

    protected override getResetValue(): ICardsLeftDiscardThisTurn {
        return [];
    }
}
