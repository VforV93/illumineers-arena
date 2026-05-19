import v8 from 'node:v8';
import { GameErrorSeverity } from '../Constants';
import type Game from '../Game';
import type { GameObjectBase, GameObjectId, GameObjectRef, IGameObjectBaseState } from '../GameObjectBase';
import type { IGameSnapshot } from './SnapshotInterfaces';
import * as Contract from '../utils/Contract';
import * as Helpers from '../utils/Helpers';

/**
 * Identifier accepted by {@link GameStateManager.get} — either the legacy `GameObjectRef<T>`
 * (object with `uuid`) or the new branded `GameObjectId<T>` (string). Both round-trip to the
 * same registry entry.
 */
export type GameObjectLookup<T extends GameObjectBase = GameObjectBase> = GameObjectRef<T> | GameObjectId<T> | null | undefined;

export interface IGameObjectRegistrar {
    register(gameObject: GameObjectBase | GameObjectBase[]): void;
    get<T extends GameObjectBase>(idOrRef: GameObjectLookup<T>): T | null;

    /**
     * Avoid using this outside of advanced scenarios. This cannot enforce type safety
     * unlike `get` and may result in runtime errors if used incorrectly.
     */
    getUnsafe<T extends GameObjectBase>(uuid: string): T;
}

export class GameStateManager implements IGameObjectRegistrar {
    private readonly game: Game;
    private readonly gameObjectMapping = new Map<string, GameObjectBase>();

    private allGameObjects: GameObjectBase[] = [];

    private _lastGameObjectId = 0;

    // Unused for now but will be used to detect GO creation during the rollback process later on.
    private _isRollingBack = false;

    public get lastGameObjectId(): number {
        return this._lastGameObjectId;
    }

    public constructor(game: Game) {
        this.game = game;
    }

    public get<T extends GameObjectBase>(idOrRef: GameObjectLookup<T>): T | null {
        if (idOrRef == null) {
            return null;
        }
        const uuid = typeof idOrRef === 'string' ? idOrRef : idOrRef.uuid;
        if (!uuid) {
            return null;
        }

        const ref = this.gameObjectMapping.get(uuid);
        const errorMessage = `Tried to get a Game Object but the UUID is not registered: ${uuid}. This *VERY* bad and should not be possible w/o breaking the engine, stop everything and fix this now.`;
        try {
            Contract.assertNotNullLike(ref, errorMessage);
        } catch (error) {
            this.game.reportError(error, GameErrorSeverity.SevereHaltGame);
            throw error;
        }
        return ref as T;
    }

    /** Avoid using this outside of advanced scenarios. This cannot enforce type safety unlike `get` and may result in runtime errors if used incorrectly. */
    public getUnsafe<T extends GameObjectBase>(uuid: string): T {
        const ref = this.gameObjectMapping.get(uuid);
        const errorMessage = `Tried to get a Game Object but the UUID is not registered: ${uuid}. This *VERY* bad and should not be possible w/o breaking the engine, stop everything and fix this now.`;
        try {
            Contract.assertNotNullLike(ref, errorMessage);
        } catch (error) {
            this.game.reportError(error, GameErrorSeverity.SevereHaltGame);
            throw error;
        }
        return ref as T;
    }

    public register(gameObject: GameObjectBase | GameObjectBase[]) {
        gameObject = Helpers.asArray(gameObject);

        for (const go of gameObject) {
            Contract.assertIsNullLike(go.uuid,
                `Tried to register a Game Object that was already registered ${go.uuid}`
            );

            // Keep 'GameObject_' prefix: PR 23a established this format and tests depend on it.
            const nextId = this._lastGameObjectId + 1;
            go.uuid = 'GameObject_' + nextId;
            this._lastGameObjectId = nextId;

            this.allGameObjects.push(go);
            this.gameObjectMapping.set(go.uuid, go);
        }
    }

    /**
     * Removes GameObjects that are no longer reachable (i.e. `hasRef` returns false).
     * In PR 30.2 `hasRef` is stubbed to always return `true`, so this method is a
     * no-op in practice — proper reachability tracking lands in PR 31.
     */
    public removeUnusedGameObjects() {
        const removalUuids = new Set<string>();
        const removalIndexes = new Set<number>();

        for (let i = this.allGameObjects.length - 1; i >= 0; i--) {
            const go = this.allGameObjects[i];

            if (!go.hasRef) {
                removalIndexes.add(i);
                removalUuids.add(go.uuid);
            }
        }

        this.allGameObjects = this.allGameObjects.filter((_, index) => !removalIndexes.has(index));

        for (const removeUuid of removalUuids) {
            this.gameObjectMapping.delete(removeUuid);
        }
    }

    /**
     * Removes unused game objects then serializes all remaining GO states into a
     * single v8 Buffer (`Record<uuid, IGameObjectBaseState>`).
     *
     * The caller (SnapshotFactory) is responsible for separately serializing
     * `game.state` into `IGameSnapshot.gameState`; this method returns only the
     * `states` Buffer (i.e. `IGameSnapshot.states`).
     */
    public buildGameStateForSnapshot(): Buffer {
        this.removeUnusedGameObjects();

        // v8.serialize makes its own copy of the state, so getStateUnsafe (no clone) is safe here
        // and avoids a structuredClone per GO. Mirrors forceteki's serialization path.
        const stateRecord: Record<string, IGameObjectBaseState> = {};
        for (const go of this.allGameObjects) {
            stateRecord[go.uuid] = go.getStateUnsafe();
        }
        return v8.serialize(stateRecord);
    }

    /**
     * Rolls back all registered GameObjects and game.state to the given snapshot.
     *
     * @param snapshot - The snapshot to restore.
     * @param beforeRollbackSnapshot - Optional pre-rollback snapshot used to recover if
     *   the rollback itself fails. If omitted and a rollback error occurs, an error is thrown.
     * @returns true on success, false if a secondary recovery rollback succeeded instead.
     */
    public rollbackToSnapshot(snapshot: IGameSnapshot, beforeRollbackSnapshot?: IGameSnapshot): boolean {
        Contract.assertNotNullLike(snapshot, 'Empty snapshot provided for rollback');
        this._isRollingBack = true;
        try {
            const removals: { index: number; go: GameObjectBase; oldState: IGameObjectBaseState }[] = [];
            const updates: { go: GameObjectBase; oldState: IGameObjectBaseState }[] = [];

            let rollbackError: Error | null = null;
            try {
                this.game.state = v8.deserialize(snapshot.gameState);

                const snapshotStatesByUuid = v8.deserialize(snapshot.states) as Record<string, IGameObjectBaseState>;

                // Indexes in last to first for the purpose of removal.
                for (let i = this.allGameObjects.length - 1; i >= 0; i--) {
                    const go = this.allGameObjects[i];
                    // TODO(PR 31): add initialized guard once GameObjectBase tracks it

                    // setState swaps `this.state` to a new (structured-cloned) object, so the
                    // existing reference returned by getStateUnsafe stays stable as our oldState
                    // even after the swap — no per-GO clone needed. Mirrors forceteki.
                    const oldState = go.getStateUnsafe();

                    const updatedState = snapshotStatesByUuid[go.uuid];
                    if (!updatedState) {
                        removals.push({ index: i, go, oldState });
                        continue;
                    }

                    updates.push({ go, oldState });
                    go.setState(updatedState);
                }

                for (const removed of removals) {
                    removed.go.cleanupOnRemove(removed.oldState);
                }
            } catch (error) {
                rollbackError = error instanceof Error ? error : new Error(String(error));

                if (!beforeRollbackSnapshot) {
                    // TODO(PR 31): wire severe rollback failure reporting
                    throw error;
                }
            }

            // If we hit an error during rollback, attempt to restore the state before the rollback.
            if (rollbackError) {
                try {
                    this.rollbackToSnapshot(beforeRollbackSnapshot);
                    return false;
                } catch (error) {
                    // TODO(PR 31): wire severe rollback failure reporting
                    throw error;
                }
            }

            // Remove GOs that hadn't yet been created by this snapshot point.
            const removalIndexSet = new Set<number>();
            for (const removed of removals) {
                removalIndexSet.add(removed.index);
            }
            this.allGameObjects = this.allGameObjects.filter((_, index) => !removalIndexSet.has(index));

            for (const removed of removals) {
                this.gameObjectMapping.delete(removed.go.uuid);
            }

            this._lastGameObjectId = snapshot.lastGameObjectId;

            // Inform GOs that all states have been updated.
            // NOTE: illumineers' afterSetAllState() takes no argument (forceteki takes oldState).
            for (const update of updates) {
                update.go.afterSetAllState();
            }

            return true;
        } finally {
            this._isRollingBack = false;
        }
    }
}
