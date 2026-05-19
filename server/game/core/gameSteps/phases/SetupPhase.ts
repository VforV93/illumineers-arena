import type Game from '../../Game';
import { Phase, PhaseInitializeMode } from './Phase';
import { SimpleStep } from '../SimpleStep';
import { PhaseName, SnapshotType } from '../../Constants';
import { SequentialMulliganStep } from '../SequentialMulliganStep';
import { SnapshotTimepoint } from '../../snapshot/SnapshotInterfaces';

export class SetupPhase extends Phase {
    public constructor(game: Game, initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal) {
        const name = PhaseName.Setup;
        super(game, name);
        // Store the mode on the base for potential future use (e.g. skipping start-of-phase
        // snapshots on rollback resume). Per-step skip-already-done logic ships in PR 36.6+.
        this.initializeMode = initializeMode;
        this.game.currentPhase = name;
        this.pipeline.initialise([
            new SimpleStep(game, () => this.takeStartOfSetupSnapshot(), 'takeStartOfSetupSnapshot'),
            new SimpleStep(game, () => this.drawStartingHands(), 'drawStartingHands'),
            new SimpleStep(game, () => this.takeMulliganSnapshot(), 'takeMulliganSnapshot'),
            new SequentialMulliganStep(game),
            // new InkPrompt(game, 1),

            // there aren't clear game rules yet for resolving events that trigger during the setup step, so we skip the event window here
            new SimpleStep(game, () => this.endPhase(true), 'endPhase')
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
