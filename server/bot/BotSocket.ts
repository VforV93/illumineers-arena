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
            on: () => { /* no-op */ },
            removeAllListeners: () => { /* no-op */ },
            eventNames: () => [] as string[],
            join: () => { /* no-op */ },
            leave: () => { /* no-op */ },
            emit: () => { /* no-op */ },
            disconnect: () => { /* no-op */ },
        };

        super(mockSocketObj);
        this._botId = socketId;
        this.onGameStateCallback = onGameStateCallback;
    }

    public override get id() {
        return this._botId;
    }

    public override removeEventsListeners(_events) {
        // no-op
    }

    public override registerEvent(_event, _callback) {
        // no-op — bot doesn't listen for socket events
    }

    public override eventContainsListener(_event) {
        return false;
    }

    public override joinChannel(channelName) {
        this._botChannels.add(channelName);
    }

    public override leaveChannel(channelName) {
        this._botChannels.delete(channelName);
    }

    public override send(message, ...args) {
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

    public override disconnect() {
        // no-op
    }

    public override async onSocketEvent(_callback, ..._args) {
        // no-op
    }

    public override onAuthenticate(_token) {
        // no-op
    }

    public override onDisconnect(_reason) {
        // no-op
    }

    public override onError(_err) {
        // no-op
    }
}
