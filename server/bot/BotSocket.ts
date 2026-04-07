// @ts-nocheck — Socket base class is untyped JS, so override/type checks don't apply
import Socket from '../socket';
import type { BotUser } from './BotUser';

export class BotSocket extends Socket {
    private _botId: string;
    private _botChannels = new Set<string>();
    private onGameStateCallback: ((state: any) => void) | null;

    public constructor(botUser: BotUser, onGameStateCallback: (state: any) => void) {
        const socketId = `bot_socket_${botUser.id}`;
        const mockSocketObj = {
            id: socketId,
            connected: true,
            data: { user: botUser },
            request: { user: botUser },
            on: () => {},
            removeAllListeners: () => {},
            eventNames: () => [],
            join: () => {},
            leave: () => {},
            emit: () => {},
            disconnect: () => {},
        };

        super(mockSocketObj);
        this._botId = socketId;
        this.onGameStateCallback = onGameStateCallback;
    }

    get id() {
        return this._botId;
    }

    removeEventsListeners(_events) {
        // no-op
    }

    registerEvent(_event, _callback) {
        // no-op — bot doesn't listen for socket events
    }

    eventContainsListener(_event) {
        return false;
    }

    joinChannel(channelName) {
        this._botChannels.add(channelName);
    }

    leaveChannel(channelName) {
        this._botChannels.delete(channelName);
    }

    send(message, ...args) {
        if (message === 'gamestate' && this.onGameStateCallback) {
            const state = args[0];
            const ackCallback = args[1];
            setImmediate(() => {
                this.onGameStateCallback?.(state);
                if (typeof ackCallback === 'function') {
                    ackCallback();
                }
            });
        }
    }

    disconnect() {
        // no-op
    }

    async onSocketEvent(_callback, ..._args) {
        // no-op
    }

    onAuthenticate(_token) {
        // no-op
    }

    onDisconnect(_reason) {
        // no-op
    }

    onError(_err) {
        // no-op
    }
}
