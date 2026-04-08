import type Game from '../game/core/Game';
import { BotDecisionEngine } from './BotDecisionEngine';
import { botLog, botWarn, botError } from './BotLogger';

export class BotPlayer {
    private game: Game | null = null;
    private readonly gameGetter: (() => Game | undefined) | null;
    private readonly onAfterAction: (() => void) | null;
    private readonly botPlayerId: string;
    private readonly decisionEngine: BotDecisionEngine;
    private readonly delayMin: number;
    private readonly delayMax: number;
    private pendingTimeout: NodeJS.Timeout | null = null;
    private lastPromptUuid: string | null = null;
    private lastDecisionKey: string | null = null;
    private sameDecisionCount = 0;
    private processing = false;
    private destroyed = false;

    public constructor(
        botPlayerId: string,
        gameGetter?: () => Game | undefined,
        onAfterAction?: () => void,
        config?: { delayMin?: number; delayMax?: number }
    ) {
        this.botPlayerId = botPlayerId;
        this.gameGetter = gameGetter ?? null;
        this.onAfterAction = onAfterAction ?? null;
        this.decisionEngine = new BotDecisionEngine();
        this.delayMin = config?.delayMin ?? 800;
        this.delayMax = config?.delayMax ?? 2000;
    }

    public setGame(game: Game): void {
        this.game = game;
    }

    /**
     * Cancel any pending action and permanently disable this bot. Call when the
     * associated lobby is torn down so the scheduled timeout cannot fire against
     * a stale, finished game.
     */
    public destroy(): void {
        this.destroyed = true;
        if (this.pendingTimeout) {
            clearTimeout(this.pendingTimeout);
            this.pendingTimeout = null;
        }
        this.game = null;
        botLog('BotPlayer: destroyed');
    }

    private resolveGame(): Game | null {
        // When the game was injected directly via setGame(), use it.
        if (this.game) {
            return this.game;
        }
        // When a gameGetter is provided, always re-query it rather than caching
        // the result. This ensures that after cleanLobby() nulls the lobby's game
        // reference, resolveGame() returns null instead of a stale cached copy.
        if (this.gameGetter) {
            return this.gameGetter() ?? null;
        }
        return null;
    }

    public onGameStateReceived(_state: any): void {
        if (this.destroyed) {
            return;
        }
        const game = this.resolveGame();
        if (!game) {
            botWarn('BotPlayer: game not yet resolved, skipping');
            return;
        }

        const player = game.getPlayerById(this.botPlayerId);
        if (!player) {
            botWarn(`BotPlayer: player ${this.botPlayerId} not found in game`);
            return;
        }

        const prompt = player.currentPrompt();
        if (!prompt || !prompt.promptUuid) {
            botLog('BotPlayer: no prompt or no promptUuid');
            return;
        }

        botLog(`BotPlayer: received prompt — type="${prompt.promptType}" title="${prompt.promptTitle}" menu="${prompt.menuTitle}" uuid="${prompt.promptUuid}" buttons=${prompt.buttons?.length ?? 0}`);

        // Skip if waiting for opponent
        const menuTitle = (prompt.menuTitle || '').toLowerCase();
        if (menuTitle.startsWith('waiting for opponent') || menuTitle === '') {
            botLog(`BotPlayer: skipping waiting prompt — "${menuTitle}"`);
            return;
        }

        // Note: we do NOT skip based on lastPromptUuid here because some actions
        // (e.g. selecting cards in a multi-select prompt) don't change the prompt UUID.
        // The setTimeout delay prevents rapid re-processing.

        // Cancel any pending action
        if (this.pendingTimeout) {
            clearTimeout(this.pendingTimeout);
            this.pendingTimeout = null;
        }

        // Schedule action with random delay
        const delay = this.delayMin + Math.random() * (this.delayMax - this.delayMin);
        this.pendingTimeout = setTimeout(() => {
            this.pendingTimeout = null;
            this.processPrompt();
        }, delay);
    }

    private processPrompt(): void {
        if (this.destroyed) {
            return;
        }
        const game = this.resolveGame();
        if (!game || this.processing) {
            return;
        }
        this.processing = true;

        try {
            const player = game.getPlayerById(this.botPlayerId);
            if (!player) {
                return;
            }

            const prompt = player.currentPrompt();
            if (!prompt || !prompt.promptUuid) {
                return;
            }

            // Skip if waiting prompt
            const menuTitle = (prompt.menuTitle || '').toLowerCase();
            if (menuTitle.startsWith('waiting for opponent') || menuTitle === '') {
                return;
            }

            // Reset per-turn bot state whenever a genuinely new action window starts.
            // Each action window is a distinct UiPrompt with a unique UUID, so a UUID
            // change reliably signals a new turn without depending on playerIsNewlyActive,
            // which becomes false after the first game.continue() and is never true again
            // if any between-turn prompt (e.g. trigger resolution) left the bot active.
            if (prompt.promptType === 'actionWindow' && prompt.promptUuid !== this.lastPromptUuid) {
                this.decisionEngine.resetTurnState();
            }

            const decision = this.decisionEngine.decide(game, player, prompt);
            botLog(`BotPlayer: decision — type="${decision.type}" ${decision.type === 'menuButton' ? `arg="${decision.arg}"` : ''} ${decision.type === 'cardClicked' ? `card="${decision.cardUuid}"` : ''}`);

            // Stuck detection: only treat it as stuck when the SAME decision fires on the SAME
            // prompt UUID more than twice in a row. Selecting different cards on a multi-select
            // prompt (mulligan, multi-target) produces different decision keys each time and must
            // NOT trigger the fallback — doing so was the original bug.
            const decisionKey = this.makeDecisionKey(decision);
            if (prompt.promptUuid === this.lastPromptUuid && decisionKey === this.lastDecisionKey) {
                this.sameDecisionCount++;
            } else {
                this.sameDecisionCount = 0;
            }
            this.lastPromptUuid = prompt.promptUuid;
            this.lastDecisionKey = decisionKey;

            if (this.sameDecisionCount >= 2) {
                botWarn(`BotPlayer: stuck on prompt "${prompt.promptTitle}" — decision "${decisionKey}" repeated ${this.sameDecisionCount}x, forcing button click`);
                this.sameDecisionCount = 0;
                const fallbackBtn = prompt.buttons?.find((b: any) => !b.disabled);
                if (fallbackBtn) {
                    const arg = (/^\d+$/).test(String(fallbackBtn.arg)) ? parseInt(fallbackBtn.arg, 10) : fallbackBtn.arg;
                    this.executeDecision(game, { type: 'menuButton', arg: arg as any, uuid: prompt.promptUuid, method: fallbackBtn.command });
                    return;
                }
            }
            this.executeDecision(game, decision);
        } catch (err) {
            botError('BotPlayer: error processing prompt', { error: err?.message, stack: err?.stack });
        } finally {
            this.processing = false;
        }
    }

    private makeDecisionKey(decision: ReturnType<BotDecisionEngine['decide']>): string {
        switch (decision.type) {
            case 'menuButton': return `menuButton:${decision.uuid}:${decision.arg}`;
            case 'perCardMenuButton': return `perCardMenuButton:${decision.uuid}:${decision.cardUuid}:${decision.arg}`;
            case 'cardClicked': return `cardClicked:${decision.cardUuid}`;
            case 'directAction': return `directAction:${decision.sourceCardUuid}:${decision.actionType}`;
            case 'statefulPromptResults': return `statefulPromptResults:${decision.uuid}`;
            case 'none': return 'none';
        }
    }

    private executeDecision(game: Game, decision: ReturnType<BotDecisionEngine['decide']>): void {
        if (decision.type === 'none') {
            return;
        }

        try {
            switch (decision.type) {
                case 'menuButton':
                    // arg may be a number (handler index) or string (card id / keyword)
                    game.menuButton(this.botPlayerId, decision.arg as any, decision.uuid, decision.method);
                    break;
                case 'perCardMenuButton':
                    game.perCardMenuButton(this.botPlayerId, decision.arg as any, decision.cardUuid, decision.uuid, decision.method);
                    break;
                case 'cardClicked':
                    game.cardClicked(this.botPlayerId, decision.cardUuid);
                    break;
                case 'directAction':
                    game.directAction(this.botPlayerId, {
                        sourceCardUuid: decision.sourceCardUuid,
                        actionType: decision.actionType,
                        targetCardUuids: decision.targetCardUuids ?? [],
                    });
                    break;
                case 'statefulPromptResults':
                    game.statefulPromptResults(this.botPlayerId, decision.results, decision.uuid);
                    break;
            }

            game.continue();
            // Push updated game state to all players (including bot) so follow-up prompts are delivered
            this.onAfterAction?.();
            botLog('BotPlayer: decision executed and game continued');
        } catch (err) {
            botError('BotPlayer: error executing decision', {
                error: err?.message,
                stack: err?.stack,
                decisionType: decision.type,
            });
        }
    }
}
