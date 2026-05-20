import { PhaseName } from '../../Constants';
import type Game from '../../Game';
import { Phase, PhaseInitializeMode } from './Phase';
import { SimpleStep } from '../SimpleStep';
import { ActionWindow } from '../ActionWindow';

export class ActionPhase extends Phase {
    private readonly getNextActionNumber: () => number;

    // each ActionWindow will use this handler to indicate if the window was passed or not
    private readonly passStatusHandler = (passed: boolean) => this.prevPlayerPassed = passed;

    private prevPlayerPassed = false;

    public constructor(game: Game, getNextActionNumber: () => number, initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal) {
        super(game, PhaseName.Action);

        this.getNextActionNumber = getNextActionNumber;

        const phaseSteps: SimpleStep[] = [];

        // setupActionPhase opens player.resetForActionPhase + start-of-action quick snapshots.
        // Only re-run on Normal flow or when explicitly resuming at the start of the phase.
        if (initializeMode === PhaseInitializeMode.Normal || initializeMode === PhaseInitializeMode.RollbackToStartOfPhase) {
            phaseSteps.push(new SimpleStep(this.game, () => this.setupActionPhase(initializeMode), 'setupActionPhase'));
        }

        // queueNextAction is the action loop. Skip it when the rollback target is end-of-phase
        // (the loop already completed pre-snapshot). The first window always uses the current
        // game.actionNumber — on Normal flow this is the value bumped before the phase started,
        // on rollback it's the snapshot's value. Mirrors forceteki ActionPhase.ts:34.
        if (initializeMode !== PhaseInitializeMode.RollbackToEndOfPhase) {
            phaseSteps.push(new SimpleStep(this.game, () => this.queueNextAction(this.game.actionNumber), 'queueNextAction'));
        }

        phaseSteps.push(new SimpleStep(this.game, () => this.tearDownActionPhase(), 'tearDownActionPhase'));

        this.initialise(phaseSteps, initializeMode);
    }

    private setupActionPhase(initializeMode: PhaseInitializeMode) {
        // Quick start-of-action snapshots — added to a player's quickSnapshots queue so that
        // their first undo of the turn rolls back to the start of the action phase rather
        // than skipping past it.
        //
        // Active player: ALWAYS add. Lorcana has no post-mulligan / pre-action prompt
        // (no SetupResource analogue), so without this seed the active player's queue would
        // jump from Setup-Mulligan straight to the first Action snapshot, and a Previous
        // rollback after one ink would land in the Mulligan step.
        //
        // Inactive player: keep the forceteki gate — only add if they were prompted during
        // start-of-phase events (e.g. an opposing trigger targeting them). They never act
        // during the active player's turn so a generic seed isn't needed.
        if (initializeMode === PhaseInitializeMode.Normal) {
            for (const player of this.game.getPlayers()) {
                const isActivePlayer = this.game.actionPhaseActivePlayer?.id === player.id;
                if (isActivePlayer || this.game.hasBeenPrompted(player)) {
                    this.game.snapshotManager.addQuickStartOfActionSnapshot(player.id);
                }
            }
        }

        for (const player of this.game.getPlayers()) {
            player.resetForActionPhase();
        }
    }

    public queueNextAction(actionNumber: number) {
        this.game.queueStep(new ActionWindow(
            this.game,
            this.prevPlayerPassed,
            this.passStatusHandler,
            actionNumber,
        ));

        this.game.queueSimpleStep(() => this.rotateActiveQueueNextAction(), 'rotateActiveQueueNextAction');
    }

    private rotateActiveQueueNextAction() {
        const currentActivePlayerPaased = this.game.actionPhaseActivePlayer?.passedActionPhase;
        // breaks the action loop if both players have passed

        this.game.queueSimpleStep(() => {
            if (!currentActivePlayerPaased) {  //  !== null
                this.game.queueSimpleStep(() => this.queueNextAction(this.getNextActionNumber()), 'queueNextAction');
            }
        }, 'check active player queue next action');
    }

    // --------------------- TODO: these methods are a pretty hacky way of resetting the action, need to investigate to see if there's a better way ---------------
    private tearDownActionPhase() {
        for (const player of this.game.getPlayers()) {
            player.cleanupFromActionPhase();
        }
    }

    public override resetPhase(): void {
        this.pipeline.clearSteps();
    }

    public postRollbackOperations() {
        this.resetPhase();
        // Reuse the snapshot's actionNumber for the resumed window — same as the constructor's
        // first-window queueing in any rollback initializeMode.
        this.queueNextAction(this.game.actionNumber);

        // continue the action phase again.
        this.continue();
    }
}
