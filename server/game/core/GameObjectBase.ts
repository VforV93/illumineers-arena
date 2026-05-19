import type Game from './Game';
import { registerStateBase } from './state/class-decorators';
import { statePrimitiveSetOnce } from './state/state-decorators';
import * as Helpers from './utils/Helpers';

export interface IGameObjectBaseState {
    uuid: string;
}

export interface IGameObjectBase<T extends IGameObjectBaseState = IGameObjectBaseState> {
    getRef<TRef extends GameObjectBase<T>>(): GameObjectRef<TRef>;
}

/**
 * A wrapper object that contains a UUID. This should be used when saving any object reference to the state object.
 * Never create an object with this interface manually, instead always use {@link GameObjectBase.getRef} to create an instance.
 * @template T The template itself is unused, but it can provide some type safety, or at least awareness,
 * of what type the GameObjectRef was created from. See the Card.controller set property for an example.
 * @example this.state.controllerRef = player.getRef();
 * // ... elsewhere
 * const player = this.game.gameObjectManager.get(this.state.controllerRef);
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars, unused-imports/no-unused-vars
export interface GameObjectRef<T extends GameObjectBase = GameObjectBase> {
    isRef: true;
    uuid: string;
}

/**
 * GameObjectBase simply defines this as an object with state, and with a unique identifier.
 */
@registerStateBase()
export abstract class GameObjectBase<T extends IGameObjectBaseState = IGameObjectBaseState> implements IGameObjectBase<T> {
    // Init state as a class-field initializer (not in the constructor body) so it runs BEFORE
    // any decorated accessor init() calls in child classes — see TC39 class-field ordering.
    // Casting via `unknown` is intentional: concrete subclasses fully populate state via their
    // own decorated accessors; the empty object is just the seed for the chain.
    protected state: T = {} as unknown as T;

    /**
     * If true, this GO's state is always included in snapshots — even if no other
     * GO holds a ref to it. Subclasses set this to `true` when their identity must
     * survive snapshots regardless of reachability (e.g. `StateWatcher`).
     *
     * Read by the snapshot machinery's reachability sweep (Phase C+).
     */
    public alwaysTrackState = false;

    /**
     * Stubbed to always return true in PR 30.2 — proper reachability tracking lands in PR 31
     * along with `removeUnusedGameObjects`. Returning true here keeps every GO in the registry
     * (no GC), which is the safe behavior pre-orchestrator.
     */
    public readonly hasRef = true;

    @statePrimitiveSetOnce<string>() public accessor uuid!: string;

    /**
     * Creates a new GameObjectBase instance.
     * @param game - The game instance this object belongs to
     */
    public constructor(
        public game: Game
    ) {
        // All state defaults *must* happen before registration, so we can't rely on the derived constructor to set the defaults as register will already be called.
        this.setupDefaultState();
        this.game.gameObjectManager.register(this);
    }

    // ==================== PUBLIC METHODS ====================

    /**
     * Sets the state of this game object.
     * @param state - The new state to set
     */
    public setState(state: T) {
        const oldState = this.state;
        this.state = structuredClone(state);
        this.afterSetState(oldState);
    }

    /**
     * Gets a copy of the current state.
     * This must return a copy, without any references, hence the use of structuredClone.
     * @returns A deep copy of the current state
     */
    public getState() {
        return structuredClone(this.state);
    }

    /**
     * A function for game to call on all objects after all state has been rolled back.
     * For example, to cache calculated values.
     */
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public afterSetAllState() { }

    /**
     * A function for game to call on a GameObject that is being REMOVED during a
     * snapshot rollback (i.e. the GO was created after the snapshot was taken, so
     * restoring the snapshot drops it). Use this hook to unregister listeners,
     * remove from external registries, or otherwise tear down the GO's external
     * footprint.
     *
     * The `oldState` parameter is the GO's state at the moment of removal — useful
     * if cleanup needs to read fields that the rollback has just overwritten.
     *
     * Default: no-op. Subclasses with external footprints (e.g. {@link StateWatcher},
     * {@link AbilityLimit}'s event-listener subclasses) override this hook.
     */
    // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
    public cleanupOnRemove(oldState: T): void { }

    /**
     * Creates a reference to this game object.
     * @template T - The type of the game object reference
     * @returns A GameObjectRef containing the UUID of this object
     */
    public getRef<T extends GameObjectBase = this>(): GameObjectRef<T> {
        const ref = { isRef: true, uuid: this.uuid };

        if (Helpers.isDevelopment()) {
            // This property is for debugging purposes only and should never be referenced within the code.
            Object.defineProperty(ref, 'gameObject', {
                value: this,
                writable: false,
                enumerable: false,
                configurable: false,
            });
        }

        return ref as GameObjectRef<T>;
    }

    /**
     * Shortcut to get the Game Object from a Ref.
     * @template T - The type of the game object to retrieve
     * @param ref - The GameObjectRef to resolve
     * @returns The game object instance
     */
    public getObject<T extends GameObjectBase>(ref: GameObjectRef<T>): T {
        return this.game.gameObjectManager.get(ref);
    }

    // ==================== PROTECTED METHODS ====================

    /**
     * An overridable method so a child can set defaults for its state.
     * Always ensure to call super.setupDefaultState() as the first line if you do override this.
     */
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    protected setupDefaultState() { }

    /**
     * A function for game to call after the state for this object has been rolled back.
     * This can be used to compare old and new states and trigger function calls if needed.
     * @param oldState - The previous state before the rollback
     */
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    protected afterSetState(oldState: T) { }
}