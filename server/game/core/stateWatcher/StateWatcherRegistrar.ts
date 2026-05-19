import type { IStateListenerProperties } from '../../Interfaces';
import type Game from '../Game';
import { GameObjectBase, type IGameObjectBaseState } from '../GameObjectBase';
import { registerState } from '../state/class-decorators';
import * as Contract from '../utils/Contract';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IStateWatcherRegistrarState extends IGameObjectBaseState { }

/**
 * Helper for managing the operation of {@link StateWatcher} implementations.
 * Holds the state objects that the watchers interact with, registers the
 * triggers for updating them, and tracks which watcher types are registered.
 */
@registerState({ copyMode: 'shallow', autoInitialize: false })
export class StateWatcherRegistrar extends GameObjectBase<IStateWatcherRegistrarState> {
    public override alwaysTrackState = true;

    private watchedState = new Map<string, any>();
    private handlers = new Map<string, { eventName: string; handler: (event: any) => void }[]>();

    public constructor(game: Game) {
        super(game);
    }

    public isRegistered(watcherKey: string) {
        return this.watchedState.has(watcherKey);
    }

    public register(watcherKey: string, initialValue: any, listeners: IStateListenerProperties<any>[]) {
        if (this.isRegistered(watcherKey)) {
            return;
        }

        // set the initial state value
        this.setStateValue(watcherKey, initialValue, true);

        const watcherHandlers: { eventName: string; handler: (event: any) => void }[] = [];

        for (const listener of listeners) {
            const eventNames = Object.keys(listener.when);

            // build a handler that will use the listener's update handler to generate a new state value and then store it
            const stateUpdateHandler = (event) => {
                if (!listener.when[event.name](event)) {
                    return;
                }

                const currentStateValue = this.getStateValue(watcherKey);
                const updatedStateValue = listener.update(currentStateValue, event);
                this.setStateValue(watcherKey, updatedStateValue);
            };

            for (const eventName of eventNames) {
                this.game.on(eventName, stateUpdateHandler);
                watcherHandlers.push({ eventName, handler: stateUpdateHandler });
            }
        }

        this.handlers.set(watcherKey, watcherHandlers);
    }

    public unregister(watcherKey: string): void {
        const watcherHandlers = this.handlers.get(watcherKey);
        if (!watcherHandlers) {
            return;
        }

        for (const { eventName, handler } of watcherHandlers) {
            this.game.removeListener(eventName, handler);
        }

        this.handlers.delete(watcherKey);
        this.watchedState.delete(watcherKey);
    }

    public getStateValue(watcherKey: string): any {
        if (!this.assertRegistered(watcherKey)) {
            return null;
        }

        return this.watchedState.get(watcherKey);
    }

    public setStateValue(watcherKey: string, newValue: any, initializing: boolean = false) {
        if (!initializing && !this.assertRegistered(watcherKey)) {
            return;
        }

        this.watchedState.set(watcherKey, newValue);
    }

    private assertRegistered(watcherKey: string) {
        Contract.assertTrue(this.isRegistered(watcherKey),
            `Watcher '${watcherKey}' not found in registered watcher list: ${Array.from(this.watchedState.keys()).join(', ')}`);

        return true;
    }
}
