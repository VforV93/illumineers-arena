import { AlertType, EventName, PhaseName, SnapshotType } from '../../Constants';
import type Game from '../../Game';
import { BaseStepWithPipeline } from '../BaseStepWithPipeline';
import { SimpleStep } from '../SimpleStep';
import type { IStep } from '../IStep';
import { TriggerHandlingMode } from '../../event/EventWindow';
import * as Helpers from '../../utils/Helpers';
import { SnapshotTimepoint } from '../../snapshot/SnapshotInterfaces';

/** Indicates whether a new phase is being constructed during normal game flow or as part of a rollback. */
export enum PhaseInitializeMode {
    Normal = 'normal',
    RollbackToStartOfPhase = 'rollbackToStartOfPhase',
    RollbackToWithinPhase = 'rollbackToWithinPhase',
    RollbackToEndOfPhase = 'rollbackToEndOfPhase',
}

export abstract class Phase extends BaseStepWithPipeline {
    public constructor(
        game: Game,
        protected readonly name: PhaseName
    ) {
        super(game);
    }

    /**
     * Builds the phase pipeline as a flat list of conditionally-included SimpleSteps. Mirrors
     * forceteki's structure so rollback resumes deterministically: each phase boundary is a
     * separate pipeline entry (not nested in an event-window callback).
     *
     * Step layout:
     *   1. setCurrentPhase                — always
     *   2. takeStartOfPhaseSnapshot       — Normal flow only
     *   3. startPhase (OnPhaseStarted +   — skipped on RollbackToWithinPhase (already fired)
     *      addAlert)
     *   4. ...subclass steps...
     *   5. endPhase(initializeMode)       — always; honours mode internally
     */
    protected initialise(steps: IStep[], initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal): void {
        const startSteps: IStep[] = [
            new SimpleStep(this.game, () => this.game.currentPhase = this.name, 'setCurrentPhase')
        ];

        // Draw is a single deterministic step (draw 1) with no rollback target of its own:
        // start-of-Draw rollback collapses to StartOfReadyPhase in SnapshotManager.getQuickRollbackEntryPoint,
        // so the Draw snapshot is never used. Skip the deep-copy to save memory/CPU per turn.
        if (initializeMode === PhaseInitializeMode.Normal && this.name !== PhaseName.Draw) {
            startSteps.push(new SimpleStep(this.game, () => this.takeStartOfPhaseSnapshot(), 'takeStartOfPhaseSnapshot'));
        }

        if (initializeMode !== PhaseInitializeMode.RollbackToWithinPhase) {
            startSteps.push(new SimpleStep(this.game, () => this.startPhase(), 'startPhase'));
        }

        this.pipeline.initialise([
            ...startSteps,
            ...steps,
            new SimpleStep(this.game, () => this.endPhase(initializeMode), 'endPhase')
        ]);
    }

    protected startPhase(): void {
        // reset trackers indicating if a player has been prompted
        this.game.resetPromptedPlayersTracking();

        this.game.createEventAndOpenWindow(EventName.OnPhaseStarted, null, { phase: this.name }, TriggerHandlingMode.ResolvesTriggers, () => {
            if (this.name !== PhaseName.Setup) {
                this.game.addAlert(AlertType.Notification, '{0} - Turn: {1} - {2} Phase', this.game.actionPhaseActivePlayer.name, this.game.roundNumber, Helpers.upperCaseFirstLetter(this.name));
            }
        });
    }

    /**
     * Marks the start of this phase as a snapshottable timepoint and stores a Phase snapshot.
     * Runs as a dedicated pipeline step on Normal flow only — skipped on every rollback mode
     * (start-of-phase rollback shouldn't overwrite the snapshot it just rolled back to).
     */
    private takeStartOfPhaseSnapshot(): void {
        this.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.StartOfPhase);
        this.game.snapshotManager.takeSnapshot({
            type: SnapshotType.Phase,
            phaseName: this.name
        });
    }

    protected endPhase(initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal): void {
        const shouldUpdateTimepoint = initializeMode !== PhaseInitializeMode.RollbackToEndOfPhase;
        // Only the Action phase has an end-of-phase snapshottable timepoint today.
        // Setup/Ready end-of-phase rollback is unsupported (matches forceteki's design).
        const checkTakeSnapshot = shouldUpdateTimepoint && this.name === PhaseName.Action;

        if (shouldUpdateTimepoint) {
            this.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.EndOfPhase);

            if (checkTakeSnapshot) {
                this.game.resetPromptedPlayersTracking();
            }
        }

        this.game.createEventAndOpenWindow(EventName.OnPhaseEnded, null, { phase: this.name }, TriggerHandlingMode.ResolvesTriggers, () => this.game.currentPhase = null);

        // for post-phase state cleanup. emit directly, don't need a window.
        this.game.emit(EventName.OnPhaseEndedCleanup, { phase: this.name });

        if (checkTakeSnapshot) {
            // If a player was prompted during the end step, take an action snapshot so they can unwind to the prompt.
            this.game.queueSimpleStep(() => this.takeActionSnapshotsForPromptedPlayers(), 'takeActionSnapshotsForPromptedPlayers');
        }
    }

    /** For each prompted player at phase end, store an Action snapshot so they can unwind back to the prompt. */
    protected takeActionSnapshotsForPromptedPlayers(): void {
        for (const player of this.game.getPlayers()) {
            if (this.game.hasBeenPrompted(player)) {
                this.game.snapshotManager.takeSnapshot({
                    type: SnapshotType.Action,
                    playerId: player.id
                });
            }
        }
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public resetPhase(): void { }
}
