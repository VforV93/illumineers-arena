import type { IStateListenerResetProperties, IStateListenerProperties } from '../../Interfaces';
import type { StateWatcherName } from '../Constants';
import { GameObjectBase, type IGameObjectBaseState } from '../GameObjectBase';
import { registerStateBase } from '../state/class-decorators';
import { stateValue } from '../state/state-decorators';
import * as Contract from '../utils/Contract';
import type { StateWatcherRegistrar } from './StateWatcherRegistrar';

export interface IStateWatcherState extends IGameObjectBaseState {

    /**
     * Serialised watcher entries. GameObjectBase instances are replaced with
     * `{ __goId: uuid }` markers so that state is structuredClone / v8.serialize compatible
     * and is automatically captured/restored by the snapshot system.
     */
    entries: unknown;
}

// ─── Serialisation helpers ───────────────────────────────────────────────────

/** Sentinel marker for a serialised game-object reference. */
interface SerializedGoRef {
    readonly __goId: string;
}

function isSerializedGoRef(v: unknown): v is SerializedGoRef {
    return (
        v != null &&
        typeof v === 'object' &&
        !Array.isArray(v) &&
        '__goId' in v &&
        Object.keys(v as object).length === 1 &&
        typeof (v as Record<string, unknown>).__goId === 'string'
    );
}

/**
 * Converts a watcher value to a structuredClone-compatible form:
 *   - GameObjectBase instances → `{ __goId: uuid }` marker
 *   - Arrays → recursively serialised
 *   - Plain objects (`Object.prototype`) → recursively serialised
 *   - Other class instances (GameEvent, Attack, …) → `null`
 *   - Primitives / null → unchanged
 */
function toSerializable(value: unknown): unknown {
    if (value == null) {
        return value;
    }
    if (typeof value !== 'object') {
        return value;
    }
    if (value instanceof GameObjectBase) {
        return { __goId: value.uuid };
    }
    if (Array.isArray(value)) {
        return value.map(toSerializable);
    }
    const proto = Object.getPrototypeOf(value) as unknown;
    if (proto === Object.prototype || proto === null) {
        const result: Record<string, unknown> = {};
        for (const k of Object.keys(value as object)) {
            result[k] = toSerializable((value as Record<string, unknown>)[k]);
        }
        return result;
    }
    // Non-plain class instance (GameEvent, Attack, …) → collapse to null.
    return null;
}

/**
 * Inverse of {@link toSerializable}: resolves `{ __goId }` markers back to live
 * GameObjectBase instances via the game's object manager.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromSerializable(value: unknown, game: { gameObjectManager: { get: (id: any) => any } }): unknown {
    if (value == null) {
        return value;
    }
    if (typeof value !== 'object') {
        return value;
    }
    if (Array.isArray(value)) {
        return value.map((v) => fromSerializable(v, game));
    }
    if (isSerializedGoRef(value)) {
        return game.gameObjectManager.get(value.__goId);
    }
    const result: Record<string, unknown> = {};
    for (const k of Object.keys(value as object)) {
        result[k] = fromSerializable((value as Record<string, unknown>)[k], game);
    }
    return result;
}

// ─── StateWatcher ─────────────────────────────────────────────────────────────

/**
 * State watchers are used for cards that need to refer to events that happened in the past.
 * They work by interacting with a {@link StateWatcherRegistrar} which holds all watcher state
 * for the game. Each state watcher owns a specific entry in the registrar which it modifies
 * based on game events.
 *
 * All watchers reset at the end of the phase to an established "reset" state value. Each watcher
 * type will be registered at most once and then all instances of that watcher will access the same
 * state object, which reduces redundant operations.
 *
 * Each state watcher type will declare:
 * - a state type that it uses (the TState)
 * - a state reset method that provides an initial state to reset to
 * - a set of event triggers which will update the stored state to keep the history
 */
@registerStateBase()
export abstract class StateWatcher<TState> extends GameObjectBase<IStateWatcherState> {
    public override alwaysTrackState = true;

    /**
     * Serialised watcher entries, decorated so copyState restores them on rollback.
     * FT uses CopyMode.UseBulkCopy on the class instead — IL chose field-level decoration
     * to stay consistent with the per-field migration pattern established in Phase B/C.
     */
    @stateValue<unknown>() public accessor entries: unknown = null;

    public readonly name: StateWatcherName;

    // the state reset trigger is the end of the phase
    private readonly stateResetTrigger: IStateListenerResetProperties = {
        when: {
            onRoundEndedCleanup: () => true,
        }
    };

    private stateUpdaters: IStateListenerProperties<TState>[] = [];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private readonly eventNameMapping = new Map<string, (event: any) => void>();

    public constructor(
        name: StateWatcherName,
        private readonly registrar: StateWatcherRegistrar
    ) {
        super(registrar.game);

        this.name = name;

        // Initialise serialised entries to the reset value.
        this.entries = toSerializable(this.getResetValue());

        this.setupWatcher();
        Contract.assertTrue(this.stateUpdaters.length > 0, 'No state updaters registered');

        const stateResetUpdater: IStateListenerProperties<TState> =
            Object.assign(this.stateResetTrigger, { update: () => this.getResetValue() });
        this.stateUpdaters.push(stateResetUpdater);

        this.registerListeners();
    }

    public override getGameObjectName(): string {
        return `StateWatcher_${this.name}`;
    }

    public getCurrentValue(): TState {
        return fromSerializable(this.entries, this.game) as TState;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    public override cleanupOnRemove(_oldState: IStateWatcherState): void {
        this.unregisterListeners();
    }

    // ─── Protected API for subclasses ─────────────────────────────────────────

    /** Child classes override this to perform their {@link addUpdater} calls. */
    protected abstract setupWatcher(): void;

    /** Returns the value that the state will be reset to at the beginning of the phase. */
    protected abstract getResetValue(): TState;

    protected addUpdater(properties: IStateListenerProperties<TState>): void {
        this.stateUpdaters.push(properties);
    }

    // ─── Private helpers ──────────────────────────────────────────────────────

    private registerListeners(): void {
        Contract.assertTrue(this.eventNameMapping.size === 0, 'StateWatcher listeners already registered');

        for (const listener of this.stateUpdaters) {
            const eventNames = Object.keys(listener.when);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const stateUpdateHandler = (event: any) => {
                if (!listener.when[event.name](event)) {
                    return;
                }

                const currentValue = this.getCurrentValue();
                const updatedValue = listener.update(currentValue, event);
                this.entries = toSerializable(updatedValue);
            };

            for (const eventName of eventNames) {
                this.game.on(eventName, stateUpdateHandler);
                this.eventNameMapping.set(eventName, stateUpdateHandler);
            }
        }
    }

    private unregisterListeners(): void {
        this.eventNameMapping.forEach((handler, eventName) => {
            this.game.removeListener(eventName, handler);
        });
        this.eventNameMapping.clear();
    }
}
