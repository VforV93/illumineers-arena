import { v1 as uuid } from 'uuid';
import type { Player } from '../../Player';
import { BaseStep } from '../BaseStep';
import * as Contract from '../../utils/Contract';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import * as Helpers from '../../utils/Helpers';
import type { IButton } from '../PromptInterfaces';
import type Game from '../../Game';

export abstract class UiPrompt extends BaseStep {
    public readonly uuid = uuid();

    private previousPrompt?: UiPrompt;
    private completed = false;
    private firstContinue = true;

    // indicates that the player just became active for this prompt
    // this is passed to the FE for the sake of being able to inform the player by e.g. making a sound
    private playerIsNewlyActive = new Map<Player, boolean>();

    public constructor(game: Game) {
        super(game);

        this.clearPrompts();
    }

    public abstract menuCommand(player: Player, arg: string, uuid: string): boolean;

    public abstract activePromptInternal(player: Player): IPlayerPromptStateProperties;

    public activePrompt(player: Player): IPlayerPromptStateProperties {
        return {
            playerIsNewlyActive: this.playerIsNewlyActive.get(player) || false,
            ...this.activePromptInternal(player)
        };
    }

    public override continue(): boolean {
        if (this.firstContinue) {
            this.previousPrompt = this.game.getCurrentOpenPrompt();
            this.game.setCurrentOpenPrompt(this);

            for (const player of this.game.getPlayers()) {
                this.playerIsNewlyActive.set(player, !player.activeForPreviousPrompt);
            }
        } else {
            for (const player of this.game.getPlayers()) {
                this.playerIsNewlyActive.set(player, false);
            }
        }

        const completed = this.isComplete();

        if (completed) {
            this.clearPrompts();
        } else {
            this.setPrompt();
        }

        this.firstContinue = false;

        return completed;
    }

    public isComplete(): boolean {
        return this.completed;
    }

    public complete(): void {
        this.completed = true;
        this.game.setCurrentOpenPrompt(this.previousPrompt);
    }

    public override onMenuCommand(player: Player, arg: string, uuid: string, method: string): boolean {
        this.checkPlayerAndUuid(player, uuid);
        return this.menuCommand(player, arg, uuid);
    }

    public waitingPrompt() {
        return { menuTitle: 'Waiting for opponent' };
    }

    /** Override in subclasses to request a specific timer duration (in seconds) for this prompt */
    protected getTimerDurationSeconds(): number | undefined {
        return undefined;
    }

    public setPrompt(): void {
        for (const player of this.game.getPlayers()) {
            if (this.activeCondition(player)) {
                player.activeForPreviousPrompt = true;
                player.setPrompt(this.addButtonDefaultsToPrompt(this.activePrompt(player)));

                if (this.firstContinue) {
                    const promptTimerDuration = this.getTimerDurationSeconds();
                    if (promptTimerDuration != null) {
                        // Use stop + start to guarantee the timer restarts with the specified duration,
                        // even if it's already running from a previous prompt
                        player.actionTimer.stop();
                        player.actionTimer.start(promptTimerDuration);
                    } else {
                        // Check if this is an opponent response (player is not the action phase active player)
                        // If so, give them only 30 seconds instead of the full turn timer
                        const isOpponentResponse = this.game.actionPhaseActivePlayer != null && player !== this.game.actionPhaseActivePlayer;
                        const timeLimit = isOpponentResponse ? 45 : undefined;

                        player.actionTimer.resume(timeLimit);
                    }
                }
            } else {
                player.activeForPreviousPrompt = false;
                player.setPrompt(this.waitingPrompt());
                player.actionTimer.pause();

                // If this is a new prompt with a timer duration and the waiting player was the
                // claim target, the game has advanced (e.g. it's now the opponent's mulligan turn).
                if (this.firstContinue && this.getTimerDurationSeconds() != null &&
                  this.game.claimVictoryAvailable && this.game.claimVictoryTargetPlayerId === player.id) {
                    this.game.clearClaimVictory();
                }
            }
        }

        this.highlightSelectableCards();
    }

    protected startActionTimer(player: Player) {
        player.actionTimer.start();
    }

    protected highlightSelectableCards() {
        for (const player of this.game.getPlayers()) {
            player.setSelectableCards([]);
        }
    }

    protected activeCondition(player: Player): boolean {
        return true;
    }

    /** Public wrapper for {@link activeCondition} (used outside prompt subclasses, e.g. lobby claim-victory logic). */
    public isActiveForPlayer(player: Player): boolean {
        return this.activeCondition(player);
    }

    /** Not used for card clicks since either player can always click on cards */
    protected checkPlayerAndUuid(player: Player, uuid: string) {
        const promptClass = this.constructor.name;
        const activePlayerName = this.game.actionPhaseActivePlayer?.name ?? 'none';
        Contract.assertTrue(
            this.activeCondition(player),
            `Player ${player.name} is not active for this prompt (promptClass=${promptClass}, promptUuid=${this.uuid}, incomingUuid=${uuid}, actionPhaseActivePlayer=${activePlayerName})`
        );
        Contract.assertEqual(
            uuid,
            this.uuid,
            `Prompt UUID mismatch for player ${player.name} (promptClass=${promptClass}, expectedUuid=${this.uuid}, incomingUuid=${uuid}, actionPhaseActivePlayer=${activePlayerName})`
        );
    }

    private addButtonDefaultsToPrompt(original?: IPlayerPromptStateProperties) {
        Contract.assertNotNullLike(original);

        const newPrompt = { ...original };

        this.addDefaultsToButtons(newPrompt.buttons);
        this.addDefaultsToButtons(newPrompt.perCardButtons);

        return newPrompt;
    }

    private addDefaultsToButtons(buttons?: IButton[]) {
        for (const button of Helpers.asArray(buttons)) {
            button.command = button.command || 'menuButton';
            (button as any).uuid = this.uuid;
        }
    }

    private clearPrompts(): void {
        for (const player of this.game.getPlayers()) {
            player.cancelPrompt();
        }
    }
}
