import { randomItem } from '../../utils/Helpers';
import type Game from '../../Game';
import { Phase } from './Phase';
import { SimpleStep } from '../SimpleStep';
import { PhaseName } from '../../Constants';
import { PromptType } from '../PromptInterfaces';
import { SequentialMulliganStep } from '../SequentialMulliganStep';
import type { Player } from '../../Player';

export class SetupPhase extends Phase {
    public constructor(game: Game) {
        const name = PhaseName.Setup;
        super(game, name);
        this.game.currentPhase = name;
        this.pipeline.initialise([
            new SimpleStep(game, () => this.chooseFirstPlayer(), 'chooseFirstPlayer'),
            new SimpleStep(game, () => this.drawStartingHands(), 'drawStartingHands'),
            new SequentialMulliganStep(game),
            // new InkPrompt(game, 1),

            // there aren't clear game rules yet for resolving events that trigger during the setup step, so we skip the event window here
            new SimpleStep(game, () => this.endPhase(true), 'endPhase')
        ]);
    }

    private chooseFirstPlayer() {
        let firstPlayer: Player;
        let activePromptTitle;

        if (this.game.preselectedFirstPlayerId) {
            // Loser of previous game gets to choose
            firstPlayer = this.game.getPlayerById(this.game.preselectedFirstPlayerId);
            activePromptTitle = 'You lost the previous game. Choose the player to start:';
        } else {
            // Random selection (coin flip)
            firstPlayer = randomItem(this.game.getPlayers(), this.game.randomGenerator);
            activePromptTitle = 'You won the die. Choose the player to start:';
        }
        this.game.firstPlayerChooser = firstPlayer;

        this.game.promptWithHandlerMenu(firstPlayer, {
            promptType: PromptType.ChooseModal,
            activePromptTitle: activePromptTitle,
            waitingPromptTitle: 'Waiting for opponent to choose the player to start',
            source: 'Choose First Player',
            timerDurationSeconds: 30,
            choices: ['Yourself', 'Opponent'],
            handlers: [
                () => {
                    this.game.initialFirstPlayer = firstPlayer;
                    this.game.resolvedFirstPlayerChooserId = firstPlayer.id;
                    this.game.firstPlayerChooser = null;
                },
                () => {
                    this.game.initialFirstPlayer = firstPlayer.opponent;
                    this.game.resolvedFirstPlayerChooserId = firstPlayer.id;
                    this.game.firstPlayerChooser = null;
                }
            ]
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
