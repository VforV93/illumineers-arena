import { PhaseName } from '../../Constants';
import type Game from '../../Game';
import { Phase } from './Phase';
import { SimpleStep } from '../SimpleStep';
// import type { SnapshotManager } from '../../snapshot/SnapshotManager';
import { ActionWindow } from '../ActionWindow';

export class ActionPhase extends Phase {
    private readonly getNextActionNumber: () => number;

    // each ActionWindow will use this handler to indicate if the window was passed or not
    private readonly passStatusHandler = (passed: boolean) => this.prevPlayerPassed = passed;

    // private readonly snapshotManager: SnapshotManager;

    private prevPlayerPassed = false;

    public constructor(game: Game, getNextActionNumber: () => number /* , snapshotManager: SnapshotManager */) {
        super(game, PhaseName.Action);

        // this.snapshotManager = snapshotManager;
        this.getNextActionNumber = getNextActionNumber;

        this.initialise([
            new SimpleStep(this.game, () => this.setupActionPhase(), 'setupActionPhase'),
            new SimpleStep(this.game, () => this.queueNextAction(), 'queueNextAction'),
            new SimpleStep(this.game, () => this.tearDownActionPhase(), 'tearDownActionPhase'),
            new SimpleStep(this.game, () => this.endPhase(), 'endPhase'),
        ]);
    }

    private setupActionPhase() {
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
            // this.snapshotManager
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
