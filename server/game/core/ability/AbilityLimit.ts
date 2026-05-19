import type EventEmitter from 'events';
import { EventName } from '../Constants.js';
import type { Player } from '../Player.js';
import type { CardAbility } from './CardAbility.js';
import type Game from '../Game.js';
import { GameObjectBase, type IGameObjectBaseState } from '../GameObjectBase.js';
import { registerState, registerStateBase } from '../state/class-decorators.js';
import { statePrimitive } from '../state/state-decorators.js';

export interface IAbilityLimit {
    ability?: CardAbility;
    currentUser: null | string;
    clone(): IAbilityLimit;
    isRepeatable(): boolean;
    isAtMax(player: Player): boolean;
    increment(player: Player): void;
    reset(): void;
    registerEvents(eventEmitter: EventEmitter): void;
    unregisterEvents(eventEmitter: EventEmitter): void;
    isEpicActionLimit(): this is EpicActionLimit;
}

export type IAbilityLimitState = IGameObjectBaseState;

export type IPerGameAbilityLimitState = IAbilityLimitState;

export interface IRepeatableAbilityLimitState extends IPerGameAbilityLimitState {
    isRegistered: boolean;
}

@registerStateBase()
export abstract class AbilityLimit<T extends IAbilityLimitState = IAbilityLimitState> extends GameObjectBase<T> implements IAbilityLimit {
    public override alwaysTrackState = true;

    public ability?: CardAbility;
    public currentUser: null | string = null;
    // TODO(Phase C+): migrate useCount + currentUser to @stateValue once construction is stable.
    protected useCount = new Map<string, number>();

    public abstract clone(): IAbilityLimit;
    public abstract isRepeatable(): boolean;
    public abstract isAtMax(player: Player): boolean;

    public increment(player: Player): void {
        const key = this.getKey(player.name);
        this.useCount.set(key, this.currentForPlayer(player) + 1);
    }

    public reset(): void {
        this.useCount.clear();
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
    public registerEvents(eventEmitter: EventEmitter): void {}

    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
    public unregisterEvents(eventEmitter: EventEmitter): void {}

    public currentForPlayer(player: Player): number {
        return this.useCount.get(this.getKey(player.name)) ?? 0;
    }

    public isEpicActionLimit(): this is EpicActionLimit {
        return false;
    }

    protected getKey(player: string): string {
        if (this.currentUser) {
            return player + this.currentUser;
        }
        return player;
    }
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class UnlimitedAbilityLimit extends AbilityLimit {
    public constructor(game: Game) {
        super(game);
    }

    public clone(): UnlimitedAbilityLimit {
        return new UnlimitedAbilityLimit(this.game);
    }

    public isRepeatable(): boolean {
        return true;
    }

    public isAtMax(player: Player): boolean {
        return false;
    }
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class PerGameAbilityLimit<T extends IPerGameAbilityLimitState = IPerGameAbilityLimitState> extends AbilityLimit<T> {
    public constructor(game: Game, public max: number) {
        super(game);
    }

    public clone(): PerGameAbilityLimit {
        return new PerGameAbilityLimit(this.game, this.max);
    }

    public isRepeatable(): boolean {
        return false;
    }

    public override isAtMax(player: Player): boolean {
        return this.currentForPlayer(player) >= this.getModifiedMax(player);
    }

    private getModifiedMax(player: Player): number {
        return this.ability ? this.ability.card.getModifiedAbilityLimitMax(player, this.ability, this.max) : this.max;
    }
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class RepeatableAbilityLimit extends PerGameAbilityLimit<IRepeatableAbilityLimitState> {
    @statePrimitive() private accessor isRegistered: boolean = false;

    private resetHandlers = new Map<string, () => void>();

    public constructor(
        game: Game,
        max: number,
        private eventName: Set<EventName>
    ) {
        super(game, max);
    }

    public override clone(): RepeatableAbilityLimit {
        return new RepeatableAbilityLimit(this.game, this.max, this.eventName);
    }

    public override isRepeatable(): boolean {
        return true;
    }

    public override registerEvents(eventEmitter: EventEmitter): void {
        for (const eventN of this.eventName) {
            const handler = () => this.reset();
            this.resetHandlers.set(eventN, handler);
            eventEmitter.on(eventN, handler);
        }
        this.isRegistered = true;
    }

    public override unregisterEvents(eventEmitter: EventEmitter): void {
        for (const eventN of this.eventName) {
            const handler = this.resetHandlers.get(eventN);
            if (handler) {
                eventEmitter.removeListener(eventN, handler);
                this.resetHandlers.delete(eventN);
            }
        }
        this.isRegistered = false;
    }

    public override cleanupOnRemove(oldState: IRepeatableAbilityLimitState): void {
        if (oldState.isRegistered) {
            this.unregisterEvents(this.game as unknown as EventEmitter);
        }
    }
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class EpicActionLimit extends PerGameAbilityLimit {
    public constructor(game: Game) {
        super(game, 1);
    }

    public override clone(): EpicActionLimit {
        return new EpicActionLimit(this.game);
    }

    public override isEpicActionLimit(): this is EpicActionLimit {
        return true;
    }

    // this prevents the limit from being reset when a leader is defeated
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public override reset(): void {}
}

/**
 * Per-game factory for AbilityLimit instances. Holds a game reference so callers
 * don't need to pass `game` to each factory call. Mirrors forceteki's pattern.
 *
 * Access via `Game.abilityLimit` — instantiated once per Game in Game.js constructor.
 */
export class AbilityLimitInstance {
    private readonly game: Game;

    public constructor(game: Game) {
        this.game = game;
    }

    public repeatable(max: number, eventName: EventName): RepeatableAbilityLimit {
        return new RepeatableAbilityLimit(this.game, max, new Set([eventName]));
    }

    public perPhase(max: number): RepeatableAbilityLimit {
        return new RepeatableAbilityLimit(this.game, max, new Set([EventName.OnPhaseEnded]));
    }

    public perRound(max: number): RepeatableAbilityLimit {
        return new RepeatableAbilityLimit(this.game, max, new Set([EventName.OnRoundEnded]));
    }

    public perGame(max: number): PerGameAbilityLimit {
        return new PerGameAbilityLimit(this.game, max);
    }

    public epicAction(): EpicActionLimit {
        return new EpicActionLimit(this.game);
    }

    public unlimited(): UnlimitedAbilityLimit {
        return new UnlimitedAbilityLimit(this.game);
    }
}
