import { AlertType, PhaseName, SnapshotType } from '../../Constants';
import { EventName } from '../../Constants';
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
    private steps: IStep[] = [];

    protected initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal;

    public constructor(
        game: Game,
        protected readonly name: PhaseName
    ) {
        super(game);
    }

    public initialise(steps: IStep[], initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal): void {
        this.initializeMode = initializeMode;
        this.pipeline.initialise([new SimpleStep(this.game, () => this.createPhase(), 'createPhase')]);
        const startStep = new SimpleStep(this.game, () => this.startPhase(), 'startPhase');
        const endStep = new SimpleStep(this.game, () => this.endPhase(), 'endPhase');
        this.steps = [startStep, ...steps, endStep];
    }

    protected createPhase(): void {
        this.game.createEventAndOpenWindow(EventName.OnPhaseCreated, null, { phase: this.name }, TriggerHandlingMode.CannotHaveTriggers, () => {
            for (const step of this.steps) {
                this.game.queueStep(step);
            }
        });
    }

    protected startPhase(): void {
        // currentPhase tracking must always run — it's not part of Game.state and isn't restored
        // by the snapshot machinery. Hoisted out of the event callback so RollbackToWithinPhase
        // (which skips the OnPhaseStarted window) still updates currentPhase correctly.
        this.game.currentPhase = this.name;

        // On RollbackToWithinPhase, skip the OnPhaseStarted event window: it already fired
        // before the snapshot we just rolled back to, and re-firing would re-trigger handlers.
        if (this.initializeMode === PhaseInitializeMode.RollbackToWithinPhase) {
            return;
        }

        // reset trackers indicating if a player has been prompted
        this.game.resetPromptedPlayersTracking();

        this.game.createEventAndOpenWindow(EventName.OnPhaseStarted, null, { phase: this.name }, TriggerHandlingMode.ResolvesTriggers, () => {
            if (this.name !== PhaseName.Setup) {
                this.game.addAlert(AlertType.Notification, '{0} - Turn: {1} - {2} Phase', this.game.actionPhaseActivePlayer.name, this.game.roundNumber, Helpers.upperCaseFirstLetter(this.name));
            }

            // Snapshot the phase boundary unless this is a rollback resume.
            if (this.initializeMode === PhaseInitializeMode.Normal) {
                this.takeStartOfPhaseSnapshot();
            }
        });
    }

    /**
     * Marks the start of this phase as a snapshottable timepoint and stores a Phase snapshot.
     * Called from `startPhase` for normal-flow construction; skipped on rollback resumes.
     */
    private takeStartOfPhaseSnapshot(): void {
        this.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.StartOfPhase);
        this.game.snapshotManager.takeSnapshot({
            type: SnapshotType.Phase,
            phaseName: this.name
        });
    }

    protected endPhase(skipEventWindow = false): void {
        const shouldUpdateTimepoint = this.initializeMode !== PhaseInitializeMode.RollbackToEndOfPhase;
        // Only the Action phase has an end-of-phase snapshottable timepoint today.
        // Setup/Ready end-of-phase rollback is unsupported (matches forceteki's design).
        const checkTakeSnapshot = shouldUpdateTimepoint && this.name === PhaseName.Action;

        if (shouldUpdateTimepoint) {
            this.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.EndOfPhase);

            if (checkTakeSnapshot) {
                this.game.resetPromptedPlayersTracking();
            }
        }

        if (!skipEventWindow) {
            this.game.createEventAndOpenWindow(EventName.OnPhaseEnded, null, { phase: this.name }, TriggerHandlingMode.ResolvesTriggers, () => this.game.currentPhase = null);

            // for post-phase state cleanup. emit directly, don't need a window.
            this.game.emit(EventName.OnPhaseEndedCleanup, { phase: this.name });
        }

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
