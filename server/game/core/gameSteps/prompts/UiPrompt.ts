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

    /** Tracks every player who was rendered this prompt at least once — drives the
     *  rollback-confirmation gate in `complete()`. */
    private playersActiveForPrompt: Player[] = [];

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

        // If this prompt was shown to a non-active player and discloses new info to them,
        // require opponent confirmation for the active player to roll back past this snapshot.
        this.setRollbackConfirmation(this.playersActiveForPrompt);
    }

    /**
     * Iterates the players who saw this prompt and, when the prompt is not for the
     * action-phase active player AND it reveals new info to the opponent, flags the
     * active player's current snapshot as requiring confirmation to undo.
     */
    protected setRollbackConfirmation(playersActiveForPrompt: Player[]): void {
        for (const player of playersActiveForPrompt) {
            if (this.game.actionPhaseActivePlayer && this.game.actionPhaseActivePlayer !== player && this.isOpponentRevealNewInfoPrompt()) {
                this.game.snapshotManager.setRequiresConfirmationToRollbackCurrentSnapshot(this.game.actionPhaseActivePlayer.id);
            }
        }
    }

    /**
     * Returns true if this prompt reveals new (hidden) information to its target player.
     * Default true — almost every interactive prompt discloses something the opponent
     * shouldn't be able to silently undo. Subclasses override to opt out (e.g. pure
     * yes/no confirmations that reveal nothing).
     */
    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    protected isOpponentRevealNewInfoPrompt(): boolean {
        return true;
    }

    public override onMenuCommand(player: Player, arg: string, uuid: string, method: string): boolean {
        this.checkPlayerAndUuid(player, uuid);
        if (this.isDisabledButtonArg(player, arg)) {
            return false;
        }
        return this.menuCommand(player, arg, uuid);
    }

    /**
     * True when `arg` belongs to a button this prompt showed `player` as disabled. Args that match no
     * button (card uuids, dropdown options, orderings) are left to `menuCommand` to validate.
     */
    private isDisabledButtonArg(player: Player, arg: string): boolean {
        const button = Helpers.asArray(player.promptState.buttons).find((button) => String(button.arg) === String(arg));
        return !!button?.disabled;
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
                if (!this.playersActiveForPrompt.includes(player)) {
                    this.playersActiveForPrompt.push(player);
                }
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
