import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import { EventName } from '../core/Constants';
import { StateWatcherName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { Player } from '../core/Player';
import type { Card } from '../core/card/Card';

export interface CardInkedEntry {
    player: Player;
    card: Card;
}

export type ICardsInkedThisTurn = CardInkedEntry[];

export class CardsInkedThisTurnWatcher extends StateWatcher<ICardsInkedThisTurn> {
    public constructor(
        registrar: StateWatcherRegistrar,
        card: Card
    ) {
        super(StateWatcherName.CardsInkedThisTurn, registrar, card);
    }

    /** True if the given player put at least one card into their inkwell this turn. */
    public playerInkedAnyCardThisTurn(player: Player): boolean {
        return this.getCurrentValue().some((entry) => entry.player === player);
    }

    protected override setupWatcher() {
        this.addUpdater({
            when: {
                [EventName.OnCardInked]: () => true,
            },
            update: (currentState: ICardsInkedThisTurn, event: { player: Player; card: Card }) =>
                currentState.concat({
                    player: event.player,
                    card: event.card
                })
        });
    }

    protected override getResetValue(): ICardsInkedThisTurn {
        return [];
    }
}
