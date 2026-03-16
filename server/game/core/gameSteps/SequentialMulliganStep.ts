import type Game from '../Game';
import type { Player } from '../Player';
import { SimpleStep } from './SimpleStep';
import { SequentialMulliganPrompt } from './prompts/SequentialMulliganPrompt';

export class SequentialMulliganStep extends SimpleStep {
    private firstPlayerMulliganCount = -1;
    private playerCount = 0;

    public constructor(game: Game) {
        super(game, () => this.executeSequentialMulligan(this.game.getActivePlayer()), 'SequentialMulligan');
    }

    private executeSequentialMulligan(playerToMulligan: Player) {
        const players = this.game.getPlayers();

        if (this.playerCount >= players.length) {
            // All players have completed their mulligans
            return;
        }

        // Create mulligan prompt for current player
        const mulliganPrompt = new SequentialMulliganPrompt(
            this.game,
            playerToMulligan,
            this.firstPlayerMulliganCount
        );

        // Queue the mulligan prompt
        this.game.queueStep(mulliganPrompt);

        // Queue the next step to handle completion and rotation
        this.game.queueSimpleStep(() => this.handleMulliganCompletion(playerToMulligan, mulliganPrompt), 'handleMulliganCompletion');
    }

    private handleMulliganCompletion(player: Player, mulliganPrompt: SequentialMulliganPrompt) {
        // Store the mulligan count for the first player
        if (this.playerCount === 0) {
            this.firstPlayerMulliganCount = mulliganPrompt.getMulliganCount();
        }

        this.playerCount++;

        // If there are more players, rotate and continue
        if (this.playerCount < this.game.getPlayers().length) {
            const nextPlayerToMulligan = this.game.getOtherPlayer(player);

            this.game.queueSimpleStep(() => this.executeSequentialMulligan(nextPlayerToMulligan), 'continueSequentialMulligan');
        } else {
            // All mulligans complete — reset timers for round start
            this.game.queueSimpleStep(() => this.resetTimersForRoundStart(), 'resetTimersAfterMulligan');
        }
    }

    private resetTimersForRoundStart() {
        for (const player of this.game.getPlayers()) {
            player.actionTimer.stop();
            player.actionTimer.start();
            player.actionTimer.pause();
        }
    }
}
