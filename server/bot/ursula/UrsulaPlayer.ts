import type Game from '../../game/core/Game';
import type { Player } from '../../game/core/Player';
import { UrsulaTurnExecutor } from './UrsulaTurnExecutor';
import { botLog, botError } from '../BotLogger';

/**
 * Driver for the Ursula seat in a DeepTrouble co-op game.
 *
 * Unlike BotPlayer, Ursula does NOT react to prompts. Her turn is scripted by
 * UrsulaTurnExecutor and invoked by the game pipeline when it becomes her turn.
 * This class is a thin lifecycle wrapper that the lobby/GameServer holds onto.
 */
export class UrsulaPlayer {
    private game: Game | null = null;
    private readonly gameGetter: (() => Game | undefined) | null;
    private readonly onAfterAction: (() => void) | null;
    private readonly ursulaPlayerId: string;
    private readonly executor: UrsulaTurnExecutor;
    private destroyed = false;

    public constructor(
        ursulaPlayerId: string,
        gameGetter?: () => Game | undefined,
        onAfterAction?: () => void
    ) {
        this.ursulaPlayerId = ursulaPlayerId;
        this.gameGetter = gameGetter ?? null;
        this.onAfterAction = onAfterAction ?? null;
        this.executor = new UrsulaTurnExecutor();
    }

    public setGame(game: Game): void {
        this.game = game;
    }

    public destroy(): void {
        this.destroyed = true;
        this.game = null;
        botLog('UrsulaPlayer: destroyed');
    }

    private resolveGame(): Game | null {
        if (this.game) return this.game;
        if (this.gameGetter) return this.gameGetter() ?? null;
        return null;
    }

    /**
     * Run Ursula's full scripted turn. Called by the CoopRoundPipeline when her turn begins.
     */
    public async runTurn(): Promise<void> {
        if (this.destroyed) return;
        const game = this.resolveGame();
        if (!game) {
            botLog('UrsulaPlayer: game not resolved, skipping turn');
            return;
        }
        const ursula = (game as any).getPlayerById?.(this.ursulaPlayerId) as Player | undefined;
        if (!ursula) {
            botLog(`UrsulaPlayer: player ${this.ursulaPlayerId} not found`);
            return;
        }
        try {
            await this.executor.executeTurn(game, ursula);
            (game as any).continue?.();
            this.onAfterAction?.();
        } catch (err: any) {
            botError('UrsulaPlayer: error during scripted turn', {
                error: err?.message,
                stack: err?.stack,
            });
        }
    }

    /**
     * No-op: Ursula does not consume gamestate pushes. Present to match BotPlayer's interface
     * so the same socket wiring works.
     */
    public onGameStateReceived(_state: any): void { /* intentionally empty */ }

    public getPlayerId(): string {
        return this.ursulaPlayerId;
    }
}
