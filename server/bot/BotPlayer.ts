import type Game from '../game/core/Game';
import { BotDecisionEngine } from './BotDecisionEngine';
import { logger } from '../logger';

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
    private processing = false;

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

    private resolveGame(): Game | null {
        if (this.game) return this.game;
        if (this.gameGetter) {
            const game = this.gameGetter();
            if (game) {
                this.game = game;
                return game;
            }
        }
        return null;
    }

    public onGameStateReceived(_state: any): void {
        const game = this.resolveGame();
        if (!game) {
            logger.warn('BotPlayer: game not yet resolved, skipping');
            return;
        }

        const player = game.getPlayerById(this.botPlayerId);
        if (!player) {
            logger.warn(`BotPlayer: player ${this.botPlayerId} not found in game`);
            return;
        }

        const prompt = player.currentPrompt();
        if (!prompt || !prompt.promptUuid) {
            logger.info('BotPlayer: no prompt or no promptUuid');
            return;
        }

        logger.info(`BotPlayer: received prompt — type="${prompt.promptType}" title="${prompt.promptTitle}" menu="${prompt.menuTitle}" uuid="${prompt.promptUuid}" buttons=${prompt.buttons?.length ?? 0}`);

        // Skip if waiting for opponent
        const menuTitle = (prompt.menuTitle || '').toLowerCase();
        if (menuTitle.startsWith('waiting for opponent') || menuTitle === '') {
            logger.info(`BotPlayer: skipping waiting prompt — "${menuTitle}"`);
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
        const game = this.resolveGame();
        if (!game || this.processing) return;
        this.processing = true;

        try {
            const player = game.getPlayerById(this.botPlayerId);
            if (!player) return;

            const prompt = player.currentPrompt();
            if (!prompt || !prompt.promptUuid) return;

            // Skip if waiting prompt
            const menuTitle = (prompt.menuTitle || '').toLowerCase();
            if (menuTitle.startsWith('waiting for opponent') || menuTitle === '') return;

            // Detect new turn by checking if we're the active player in action window
            if (prompt.promptType === 'actionWindow' && prompt.promptUuid !== this.lastPromptUuid) {
                if (this.lastPromptUuid === null || prompt.playerIsNewlyActive) {
                    this.decisionEngine.resetTurnState();
                }
            }

            this.lastPromptUuid = prompt.promptUuid;

            const decision = this.decisionEngine.decide(game, player, prompt);
            logger.info(`BotPlayer: decision — type="${decision.type}" ${decision.type === 'menuButton' ? `arg="${decision.arg}"` : ''} ${decision.type === 'cardClicked' ? `card="${decision.cardUuid}"` : ''}`);
            this.executeDecision(game, decision);
        } catch (err) {
            logger.error('BotPlayer: error processing prompt', { error: err?.message, stack: err?.stack });
        } finally {
            this.processing = false;
        }
    }

    private executeDecision(game: Game, decision: ReturnType<BotDecisionEngine['decide']>): void {
        if (decision.type === 'none') return;

        try {
            switch (decision.type) {
                case 'menuButton':
                    // arg may be a number (handler index) or string (card id / keyword)
                    game.menuButton(this.botPlayerId, decision.arg as any, decision.uuid, decision.method);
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
            logger.info('BotPlayer: decision executed and game continued');
        } catch (err) {
            logger.error('BotPlayer: error executing decision', {
                error: err?.message,
                stack: err?.stack,
                decisionType: decision.type,
            });
        }
    }
}
