import type { StateWatcherName } from '../Constants';
import type Game from '../Game';
import { GameObjectBase, type IGameObjectBaseState } from '../GameObjectBase';
import { registerState } from '../state/class-decorators';
import { stateRefMap } from '../state/state-decorators';
import type { StateWatcher } from './StateWatcher';

export interface IStateWatcherRegistrarState extends IGameObjectBaseState {

    /** Map<StateWatcherName, uuid> stored by the @stateRefMap decorator. */
    watchers: Map<StateWatcherName, string>;
}

/**
 * Helper for managing the operation of {@link StateWatcher} implementations.
 * Tracks which watcher types are registered and provides factory-based access
 * so that each watcher type is instantiated at most once per game.
 */
@registerState({ copyMode: 'shallow', autoInitialize: false })
export class StateWatcherRegistrar extends GameObjectBase<IStateWatcherRegistrarState> {
    public override alwaysTrackState = true;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    @stateRefMap<StateWatcherName, StateWatcher<any>>()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    private accessor watchers = new Map<StateWatcherName, StateWatcher<any>>();

    public constructor(game: Game) {
        super(game);
    }

    public isRegistered(watcherName: StateWatcherName): boolean {
        return this.watchers.has(watcherName);
    }

    /**
     * Returns the watcher for the given name, creating it via the factory if not yet registered.
     * Guarantees that each watcher type is instantiated at most once for the lifetime of the game.
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    public registerWatcher<TWatcher extends StateWatcher<any>>(
        name: StateWatcherName,
        watcherFactory: (registrar: StateWatcherRegistrar) => TWatcher
    ): TWatcher {
        let watcher = this.watchers.get(name) as TWatcher | undefined;
        if (!watcher) {
            watcher = watcherFactory(this);
            this.watchers.set(name, watcher);
        }
        return watcher;
    }

    public override getGameObjectName(): string {
        return 'StateWatcherRegistrar';
    }
}
