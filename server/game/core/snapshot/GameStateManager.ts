import v8 from 'node:v8';
import { GameErrorSeverity } from '../Constants';
import type Game from '../Game';
import type { GameObjectBase, GameObjectRef, IGameObjectBaseState } from '../GameObjectBase';
import type { IGameSnapshot } from './SnapshotInterfaces';
import * as Contract from '../utils/Contract';
import * as Helpers from '../utils/Helpers';

export interface IGameObjectRegistrar {
    register(gameObject: GameObjectBase | GameObjectBase[]): void;
    get<T extends GameObjectBase>(gameObjectRef: GameObjectRef<T>): T | null;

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

    public get<T extends GameObjectBase>(gameObjectRef: GameObjectRef<T>): T | null {
        if (!gameObjectRef?.uuid) {
            return null;
        }

        const ref = this.gameObjectMapping.get(gameObjectRef.uuid);
        const errorMessage = `Tried to get a Game Object but the UUID is not registered: ${gameObjectRef.uuid}. This *VERY* bad and should not be possible w/o breaking the engine, stop everything and fix this now.`;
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
     * Serializes the current game state (game.state + all registered GO states) into
     * two v8-serialized Buffers suitable for embedding in an IGameSnapshot.
     *
     * Called by SnapshotFactory (PR 30.3) when taking a snapshot.
     */
    public buildGameStateForSnapshot(): { gameState: Buffer; states: Buffer } {
        this.removeUnusedGameObjects();

        const gameState = v8.serialize(this.game.state);

        const stateRecord: Record<string, IGameObjectBaseState> = {};
        for (const go of this.allGameObjects) {
            // getState() does a structuredClone internally — functionally equivalent to getStateUnsafe()
            // for serialization purposes, just with an extra clone. Acceptable until PR 31 adds getStateUnsafe.
            stateRecord[go.uuid] = go.getState();
        }
        const states = v8.serialize(stateRecord);

        return { gameState, states };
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

                    // getState() does a structuredClone so we hold a stable copy of the pre-rollback state.
                    const oldState = go.getState();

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
