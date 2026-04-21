import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import { EventName, StateWatcherName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { Card } from '../core/card/Card';
import type { Player } from '../core/Player';

export interface CharacterHealedEntry {
    card: Card;
    controller: Player;
    amount: number;
}

export type ICharactersHealedThisPhase = CharacterHealedEntry[];

export class CharactersHealedThisPhaseWatcher extends StateWatcher<ICharactersHealedThisPhase> {
    public constructor(
        registrar: StateWatcherRegistrar,
        card: Card
    ) {
        super(StateWatcherName.CharactersHealedThisPhase, registrar, card);
    }

    /** Returns true if any character controlled by the given player had damage removed this phase */
    public playerHealedACharacter(player: Player): boolean {
        return this.getCurrentValue().some((entry) => entry.controller === player);
    }

    /** Returns the total damage healed from characters controlled by the given player */
    public totalHealedByPlayer(player: Player): number {
        return this.getCurrentValue()
            .filter((entry) => entry.controller === player)
            .reduce((sum, entry) => sum + entry.amount, 0);
    }

    protected override setupWatcher() {
        this.addUpdater({
            when: {
                [EventName.OnDamageHealed]: (event) => event.card?.isCharacter() ?? false,
            },
            update: (currentState: ICharactersHealedThisPhase, event: any) =>
                currentState.concat({
                    card: event.card,
                    controller: event.card.controller,
                    amount: event.damageHealed ?? 0,
                })
        });
    }

    protected override getResetValue(): ICharactersHealedThisPhase {
        return [];
    }
}
