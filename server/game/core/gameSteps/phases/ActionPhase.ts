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
        // (the loop already completed pre-snapshot).
        if (initializeMode !== PhaseInitializeMode.RollbackToEndOfPhase) {
            phaseSteps.push(new SimpleStep(this.game, () => this.queueNextAction(), 'queueNextAction'));
        }

        phaseSteps.push(new SimpleStep(this.game, () => this.tearDownActionPhase(), 'tearDownActionPhase'));

        this.initialise(phaseSteps, initializeMode);
    }

    private setupActionPhase(initializeMode: PhaseInitializeMode) {
        // Quick start-of-action snapshots: when the action phase starts and a player has been
        // prompted during the start-of-phase event window, store a Quick snapshot so they can
        // unwind back to the prompt point. Only fires on Normal flow (not on rollback resume).
        if (initializeMode === PhaseInitializeMode.Normal) {
            for (const player of this.game.getPlayers()) {
                if (this.game.hasBeenPrompted(player)) {
                    this.game.snapshotManager.addQuickStartOfActionSnapshot(player.id);
                }
            }
        }

        for (const player of this.game.getPlayers()) {
            player.resetForActionPhase();
        }
    }

    public queueNextAction(postUndo = false) {
        this.game.queueStep(new ActionWindow(
            this.game,
            this.prevPlayerPassed,
            this.passStatusHandler,
            postUndo ? this.game.actionNumber : this.getNextActionNumber(),
        ));

        this.game.queueSimpleStep(() => this.rotateActiveQueueNextAction(), 'rotateActiveQueueNextAction');
    }

    private rotateActiveQueueNextAction() {
        const currentActivePlayerPaased = this.game.actionPhaseActivePlayer?.passedActionPhase;
        // breaks the action loop if both players have passed

        this.game.queueSimpleStep(() => {
            if (!currentActivePlayerPaased) {  //  !== null
                this.game.queueSimpleStep(() => this.queueNextAction(), 'queueNextAction');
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
        this.queueNextAction(true);

        // continue the action phase again.
        this.continue();
    }
}
