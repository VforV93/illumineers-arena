import type Game from '../Game';
import type { Player } from '../Player';
import * as Contract from '../utils/Contract';
import { PlayerTimeRemainingStatus, type IActionTimer } from './IActionTimer';
import { SimpleActionTimer } from './SimpleActionTimer';

export class GameActionTimer extends SimpleActionTimer implements IActionTimer {
    private readonly game: Game;
    private readonly player: Player;

    /** safety check method to ensure that game state still matches when the timer was created to avoid accidentally kicking a player */
    private readonly checkLiveStatus: (promptUuid: string, playerActionId: number) => boolean;

    private lastPlayerActionId: number | null = null;
    private activeUiPromptId: string | null = null;

    /** True when the timer was stopped because it expired (timed out). Reset by start(). */
    private _expiredAndStopped = false;

    public get timeRemaining(): number {
        if (!this.endTime) {
            return null;
        }
        // When paused, freeze the displayed remaining time at the pause instant; otherwise it
        // would keep ticking down even though no timeout callback can fire (pause() clears them).
        const referenceTime = this.pauseTime ?? new Date();
        return Math.max(0, Math.floor((this.endTime.getTime() - referenceTime.getTime()) / 1000));
    }

    public constructor(
        timeLimitSeconds: number,
        player: Player,
        game: Game,
        onTimeout: () => void,
        checkLiveStatus: (promptUuid: string, playerActionId: number) => boolean
    ) {
        super(
            timeLimitSeconds,
            (callback, delayMs) => game.buildSafeTimeout(callback, delayMs, `Error in action timer handler for player ${player.name}`)
        );

        this.player = player;
        this.game = game;
        this.checkLiveStatus = checkLiveStatus;

        this.onSpecificTimeHandlers = [{ fireOnRemainingTimeMs: 0, handler: onTimeout }];
    }

    public override start(overrideTimeLimitSeconds?: number) {
        Contract.assertTrue(overrideTimeLimitSeconds == null || overrideTimeLimitSeconds > 0, `Received invalid time limit, must be null or greater than 0: ${overrideTimeLimitSeconds}`);

        this._expiredAndStopped = false;   // explicit turn-start always clears expired state

        this.timerOverrideValueSeconds = overrideTimeLimitSeconds;
        this._timedOut = false;

        this.stop();
        this.initializeTimersForTimeRemaining(this.getTimeLimitMs());

        this.activeUiPromptId = this.game.getCurrentOpenPrompt()?.uuid;

        // TODO: start now doesn't require the player to have an active prompt
        // // just log an error to avoid breaking the game
        // if (!this.activeUiPromptId) {
        //     logger.error(`Attempting to start action timer for player ${this.player.id} when there is no active prompt`);
        // }

        this.lastPlayerActionId = this.player.lastActionId;
    }

    public restartIfRunning() {
        if (!this.isRunning) {
            return;
        }

        this.start(this.timerOverrideValueSeconds);
        this.lastPlayerActionId = this.player.lastActionId;
    }

    /** @deprecated this is not tested yet */
    public override pause() {
        // If the timer is not running (either stopped or already paused), no need to pause
        if (!this.isRunning) {
            return;
        }

        this.pauseTime = new Date();

        // Clear the active timers but preserve endTime and pauseTime for resume
        for (const timer of this.timers) {
            clearTimeout(timer);
        }
        this.timers = [];
        this._timeRemainingStatus = PlayerTimeRemainingStatus.NoAlert;
    }

    /** @deprecated this is not tested yet */
    public override resume(overrideTimeLimitSeconds?: number) {
        // If the timer is already running, no need to resume
        if (this.isRunning) {
            return;
        }

        // If an override time limit is provided, stop and restart with the new time
        if (overrideTimeLimitSeconds != null) {
            this.stop();
            this.start(overrideTimeLimitSeconds);
            // Timer is now running with the new time limit, we're done
            return;
        }

        // If the timer is in a fully stopped state (endTime and pauseTime are both null):
        if (this.endTime === null && this.pauseTime === null) {
            if (this._expiredAndStopped && this.timerOverrideValueSeconds == null) {
                // The MAIN TURN timer expired. Stay at 00:00 until the explicit turn-start
                // (rotateActivePlayer calls start() + pause() on the player who just passed,
                // giving them a fresh paused timer for their next turn). Restarting here
                // would give the timed-out player a fresh 2:30 mid-turn just for taking
                // any action (e.g. inking a card).
                return;
            }
            // Normal stopped state (e.g. stopped before any prompt): start fresh.
            this.start();
            return;
        }

        // If endTime is null but pauseTime isn't, the timer was stopped but not cleanly - start fresh
        if (this.endTime === null) {
            this.start();
            return;
        }

        // If the timer was previously running with an override (e.g., 30s opponent response),
        // and we're now resuming without an override, start fresh with the base time limit.
        if (this.timerOverrideValueSeconds != null) {
            this.start();
            return;
        }

        Contract.assertNotNullLike(this.pauseTime, `Attempting to resume timer for player ${this.player.name} when it is not paused`);

        const timeRemainingMs = this.endTime.getTime() - this.pauseTime.getTime();

        // Clear endTime and pauseTime before reinitializing
        this.endTime = null;
        this.pauseTime = null;

        this.initializeTimersForTimeRemaining(timeRemainingMs);

        // Update the active prompt ID to the current prompt (like start() does)
        this.activeUiPromptId = this.game.getCurrentOpenPrompt()?.uuid;
        this.lastPlayerActionId = this.player.lastActionId;
    }

    public override stop() {
        for (const timer of this.timers) {
            clearTimeout(timer);
        }

        if (!this._timedOut) {
            this._timeRemainingStatus = PlayerTimeRemainingStatus.NoAlert;
        }
        this._expiredAndStopped = this._timedOut;
        this._timedOut = false;

        this.timers = [];
        this.endTime = null;
        this.pauseTime = null;
        this.lastPlayerActionId = null;
        this.activeUiPromptId = null;
    }

    /**
     * Safety check to ensure the player being timed is still active for the prompt
     * and hasn't issued any new game messages. This prevents accidentally booting
     * a player because their turn timer didn't get cleared for some reason.
     */
    protected override shouldFireHandler(): boolean {
        return this.checkLiveStatus(this.activeUiPromptId, this.lastPlayerActionId);
    }
}
