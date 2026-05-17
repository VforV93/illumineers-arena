import type Game from '../../Game';
import { BaseStepWithPipeline } from '../BaseStepWithPipeline';
import { SimpleStep } from '../SimpleStep';
import { PromptType } from '../PromptInterfaces';
import { RollDicePrompt } from '../prompts/RollDicePrompt';
import * as Contract from '../../utils/Contract';
import { GameMode } from '../../../../GameMode';

export class ChooseFirstPlayerPhase extends BaseStepWithPipeline {
    public constructor(game: Game) {
        super(game);
        this.pipeline.initialise([
            new SimpleStep(game, () => this.determineChooser(), 'determineChooser'),
            new SimpleStep(game, () => this.promptChooseFirstPlayer(), 'promptChooseFirstPlayer'),
        ]);
    }

    private determineChooser(): void {
        // DeepTrouble: per the published rules, "Ursula takes the first turn. She isn't one
        // to sit around on her tentacles!" No dice roll, no chooser prompt — set initialFirstPlayer
        // to Ursula directly via the user id passed through GameConfiguration. Mulligan happens
        // separately during SetupPhase and only iterates humans (SequentialMulliganStep filters Ursula).
        if (this.game.gameMode === GameMode.DeepTrouble && (this.game as any).ursulaUserId) {
            const ursula = this.game.getPlayerById((this.game as any).ursulaUserId);
            if (ursula) {
                this.game.initialFirstPlayer = ursula;
                return;
            }
        }
        if (this.game.preselectedFirstPlayerId) {
            const firstPlayer = this.game.getPlayerById(this.game.preselectedFirstPlayerId);
            this.game.firstPlayerChooser = firstPlayer;
        } else {
            this.game.queueStep(new RollDicePrompt(this.game));
        }
    }

    private promptChooseFirstPlayer(): void {
        // DeepTrouble short-circuit: determineChooser already set initialFirstPlayer.
        if (this.game.gameMode === GameMode.DeepTrouble && this.game.initialFirstPlayer) {
            return;
        }
        const chooser = this.game.firstPlayerChooser;
        Contract.assertNotNullLike(chooser);

        // Persist who the chooser is so callers can read it after firstPlayerChooser is cleared.
        this.game.state.resolvedFirstPlayerChooserId = chooser.id;

        const activeTitle = this.game.preselectedFirstPlayerId
            ? 'You lost the previous game. Choose the player to start:'
            : 'You won the dice roll. Choose the player to start:';

        this.game.promptWithHandlerMenu(chooser, {
            promptType: PromptType.ChooseModal,
            activePromptTitle: activeTitle,
            waitingPromptTitle: 'Waiting for opponent to choose the player to start',
            source: 'Choose First Player',
            timerDurationSeconds: 30,
            choices: ['Yourself', 'Opponent'],
            handlers: [
                () => {
                    this.game.initialFirstPlayer = chooser;
                    this.game.firstPlayerChooser = null;
                },
                () => {
                    this.game.initialFirstPlayer = chooser.opponent;
                    this.game.firstPlayerChooser = null;
                },
            ],
        });
    }
}
