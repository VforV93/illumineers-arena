import type Game from './Game';
import { registerStateBase } from './state/class-decorators';
import { statePrimitiveSetOnce } from './state/state-decorators';
import * as Contract from './utils/Contract';
import * as Helpers from './utils/Helpers';

declare const __gameObjectIdBrand: unique symbol;
declare const __gameObjectTypeBrand: unique symbol;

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
 *
 * @deprecated Use {@link GameObjectId} via {@link GameObjectBase.getObjectId} for new code.
 *             `GameObjectRef` is preserved for backward-compat during the GameObjectId migration
 *             but new state fields and call sites should adopt the branded-string form.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars, unused-imports/no-unused-vars
export interface GameObjectRef<T extends GameObjectBase = GameObjectBase> {
    isRef: true;
    uuid: string;
}

/**
 * Branded-string GO identifier. Mirrors forceteki. Use {@link GameObjectBase.getObjectId} to
 * obtain one. State fields should declare `GameObjectId<T>` (or arrays/maps of) to migrate
 * away from `GameObjectRef<T>`.
 */
export type GameObjectId<T extends IGameObjectBase = IGameObjectBase> =
    string & { readonly [__gameObjectIdBrand]: 'GameObjectId' } & { readonly [__gameObjectTypeBrand]?: T };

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
     * Read by the snapshot machinery's reachability sweep.
     */
    public alwaysTrackState = false;

    private _cannotHaveRefs = false;
    private _hasRef = false;

    public get cannotHaveRefs(): boolean {
        return this._cannotHaveRefs;
    }

    /**
     * True if at least one ref to this GO has been created (via {@link getRef}) OR if
     * {@link alwaysTrackState} is set. Used by `removeUnusedGameObjects` to garbage-collect
     * GOs that were never wired into the game state.
     */
    public get hasRef(): boolean {
        return this._hasRef || this.alwaysTrackState;
    }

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
     * Returns the live state object without cloning. Use only for serialization paths
     * (e.g. `v8.serialize` inside `buildGameStateForSnapshot`) where the consumer immediately
     * makes its own copy. Mutating this reference outside that context will silently corrupt
     * snapshots.
     * @deprecated Be ***very*** careful — this returns a direct reference and should never be stored.
     */
    public getStateUnsafe(): T {
        return this.state;
    }

    /**
     * Returns a debug-friendly name for this GO (e.g. for assertion messages). Subclasses
     * override to produce more useful labels (e.g. Card returns the card's title).
     */
    public getGameObjectName(): string {
        return 'GameObject';
    }

    /**
     * Marks this GO as cannot-have-refs. Used by `createWithoutRefsUnsafe` (forthcoming) to opt a
     * transient GO out of the registry / reachability sweep. Throws if any ref has already been
     * created.
     */
    public setCannotHaveRefs(): void {
        Contract.assertFalse(this._hasRef, `Attempting to set cannotHaveRefs=true on ${this.getGameObjectName()} (UUID: ${this.uuid}) but it already has refs (hasRef: true)`);
        this._cannotHaveRefs = true;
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
        // Mark the GO as referenced so reachability tracking knows to keep it.
        this.markReferenced('create a state ref');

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
     * Forceteki-aligned: returns this GO's UUID as a typed branded ID. Records the GO as
     * referenced (same semantics as {@link getRef}). Prefer this for state fields that follow
     * the new branded-string idiom.
     */
    public getObjectId(): GameObjectId<this> {
        this.markReferenced('create a state id');
        return this.uuid as GameObjectId<this>;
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
     * Records that a reference to this GO exists. PR 34.2 will wire this into {@link getRef}.
     * Forceteki additionally calls `assertInitialized` here — illumineers defers that until the
     * `initialize()` lifecycle is wired through production.
     */
    protected markReferenced(operation: string): void {
        Contract.assertFalse(this.cannotHaveRefs, `Attempting to ${operation} for ${this.getGameObjectName()} (UUID: ${this.uuid}) but it cannot have refs (cannotHaveRefs: true)`);
        this._hasRef = true;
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