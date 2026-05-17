import Socket from '../../socket';
import type { UrsulaUser } from './UrsulaUser';

/**
 * Mock socket for the Ursula seat. Mirrors BotSocket but is intentionally a no-op for
 * inbound events: Ursula's turn is fully scripted by UrsulaTurnExecutor, so she never
 * responds to prompts.
 */
export class UrsulaSocket extends Socket {
    private _ursulaId: string;
    private _channels = new Set<string>();
    private onGameStateCallback: ((state: any) => void) | null;

    public constructor(ursulaUser: UrsulaUser, onGameStateCallback: (state: any) => void) {
        const socketId = `ursula_socket_${ursulaUser.id}`;
        const mockSocketObj = {
            id: socketId,
            connected: true,
            data: { user: ursulaUser },
            request: { user: ursulaUser },
            on: () => { /* no-op */ },
            removeAllListeners: () => { /* no-op */ },
            eventNames: () => [] as string[],
            join: () => { /* no-op */ },
            leave: () => { /* no-op */ },
            emit: () => { /* no-op */ },
            disconnect: () => { /* no-op */ },
        };
        super(mockSocketObj);
        this._ursulaId = socketId;
        this.onGameStateCallback = onGameStateCallback;
    }

    public override get id() { return this._ursulaId; }
    public override removeEventsListeners(_events) { /* no-op */ }
    public override registerEvent(_event, _callback) { /* no-op */ }
    public override eventContainsListener(_event) { return false; }
    public override joinChannel(channelName) { this._channels.add(channelName); }
    public override leaveChannel(channelName) { this._channels.delete(channelName); }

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

    public override disconnect() { /* no-op */ }
    public override async onSocketEvent(_callback, ..._args) { /* no-op */ }
    public override onAuthenticate(_token) { /* no-op */ }
    public override onDisconnect(_reason) { /* no-op */ }
    public override onError(_err) { /* no-op */ }
}
