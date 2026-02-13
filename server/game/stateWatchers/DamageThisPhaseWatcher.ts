import { StateWatcher } from '../core/stateWatcher/StateWatcher';
import type { DamageCounterType, DamageType } from '../core/Constants';
import { StateWatcherName } from '../core/Constants';
import type { StateWatcherRegistrar } from '../core/stateWatcher/StateWatcherRegistrar';
import type { IDamageSource } from '../IDamageOrDefeatSource';
import type { Card } from '../core/card/Card';
import type { Player } from '../core/Player';

export interface DamageDealtEntry {
    damageType: DamageType | DamageCounterType;
    damageSource: IDamageSource;
    target: Card;
    amount: number;
}

export type IDamageDealtThisPhase = DamageDealtEntry[];

export class DamageThisPhaseWatcher extends StateWatcher<IDamageDealtThisPhase> {
    public constructor(
        registrar: StateWatcherRegistrar,
        card: Card
    ) {
        super(StateWatcherName.DamageThisPhase, registrar, card);
    }

    // public getDamageDealtByPlayer(player: Player, filter: (entry: DamageDealtEntry) => boolean = () => true): IDamageDealtThisPhase {
    //     return this.getCurrentValue()
    //         .filter((entry) => entry.damageSource.player === player && filter(entry));
    // }

    // public playerHasDealtDamage(player: Player, filter: (entry: DamageDealtEntry) => boolean = () => true): boolean {
    //     return this.getDamageDealtByPlayer(player, filter).length > 0;
    // }

    // This is basically the implementation of the "opposing character was damaged this turn" condition. Any kind of damage is considered valid.
    public someCharactersDamagedThisTurn(player: Player): boolean {
        return this.getCurrentValue().filter((entry) => entry.target.owner === player).length > 0;
    }

    protected override setupWatcher() {
        this.addUpdater({
            when: {
                onDamageDealt: () => true,
            },
            update: (currentState: IDamageDealtThisPhase, event: any) =>
                currentState.concat({
                    damageType: event.type,
                    damageSource: event.damageSource,
                    target: event.card,
                    amount: event.amount
                })
        });

        this.addUpdater({
            when: {
                onPutDamageCounter: () => true,
            },
            update: (currentState: IDamageDealtThisPhase, event: any) =>
                currentState.concat({
                    damageType: event.type,
                    damageSource: event.damageSource,
                    target: event.card,
                    amount: event.amount
                })
        });
    }

    protected override getResetValue(): IDamageDealtThisPhase {
        return [];
    }
}
