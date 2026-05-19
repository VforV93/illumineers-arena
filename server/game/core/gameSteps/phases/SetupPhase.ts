import type Game from '../../Game';
import { Phase, PhaseInitializeMode } from './Phase';
import { SimpleStep } from '../SimpleStep';
import { PhaseName, SnapshotType } from '../../Constants';
import { SequentialMulliganStep } from '../SequentialMulliganStep';
import { SnapshotTimepoint } from '../../snapshot/SnapshotInterfaces';
import type { IStep } from '../IStep';

export class SetupPhase extends Phase {
    public constructor(game: Game, initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal) {
        const name = PhaseName.Setup;
        super(game, name);
        this.game.currentPhase = name;
        // SetupPhase still bypasses Phase.initialise — it builds its own pipeline because the
        // mulligan flow has its own snapshotting. Phase.initialise alignment ships in PR I.2.
        const isRollback = initializeMode === PhaseInitializeMode.RollbackToWithinPhase;

        // Pre-mulligan: start-of-phase snapshot, draw starting hands, take pre-mulligan snapshot.
        // Skip on rollback — the rolled-back state already has 7 cards in hand and re-running
        // drawStartingHands would duplicate them (giving 14). Mirrors forceteki SetupPhase.ts:23-29.
        const setupSteps: IStep[] = [];
        if (!isRollback) {
            setupSteps.push(
                new SimpleStep(game, () => this.takeStartOfSetupSnapshot(), 'takeStartOfSetupSnapshot'),
                new SimpleStep(game, () => this.drawStartingHands(), 'drawStartingHands'),
                new SimpleStep(game, () => this.takeMulliganSnapshot(), 'takeMulliganSnapshot'),
            );
        }

        // Mulligan prompt: always runs when rolling back (so the user can redo their choice) and
        // on Normal flow. Mirrors forceteki SetupPhase.ts:32-37.
        const mulliganSteps: IStep[] = [
            new SequentialMulliganStep(game),
        ];

        this.pipeline.initialise([
            ...setupSteps,
            ...mulliganSteps,
            // new InkPrompt(game, 1),

            new SimpleStep(game, () => this.endPhase(initializeMode), 'endPhase')
        ]);
    }

    /**
     * Snapshots the start of the setup phase. Also feeds quick start-of-phase snapshots for each
     * player via SnapshotManager.takeSnapshot's Phase-type branch.
     */
    private takeStartOfSetupSnapshot() {
        this.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.StartOfPhase);
        this.game.snapshotManager.takeSnapshot({
            type: SnapshotType.Phase,
            phaseName: PhaseName.Setup
        });
    }

    /**
     * Snapshots the moment just before mulligan choices are made. Lets a player roll back to
     * "before mulligan" once undo is enabled (Phase G). Lorcana's Setup phase has no resource-
     * selection step, so the SetupResource timepoint from the plan is not emitted.
     */
    private takeMulliganSnapshot() {
        this.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.Mulligan);
        this.game.snapshotManager.takeSnapshot({
            type: SnapshotType.Phase,
            phaseName: PhaseName.Setup
        });
    }

    private drawStartingHands() {
        // TODO: convert these to use systems
        for (const player of this.game.getPlayers()) {
            player.shuffleDeck();
            player.drawCardsToHand(player.getStartingHandSize());
        }
    }
}
