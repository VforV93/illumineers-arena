import type Game from '../Game';
import type { Player } from '../Player';
import { SimpleStep } from './SimpleStep';
import { SequentialMulliganPrompt } from './prompts/SequentialMulliganPrompt';

const isMulliganEligible = (player: Player, ursulaUserId?: string): boolean => {
    // DeepTrouble: Ursula doesn't mulligan (she has no opening hand). Match by id since
    // isUrsula tagging happens post-init.
    if (ursulaUserId && ((player as any).state?.id === ursulaUserId || (player as any).isUrsula)) {
        return false;
    }
    return true;
};

export class SequentialMulliganStep extends SimpleStep {
    private firstPlayerMulliganCount = -1;
    private mulliganablePlayers: Player[] = [];
    private currentIndex = 0;

    public constructor(game: Game) {
        super(game, () => this.start(), 'SequentialMulligan');
    }

    private start() {
        const ursulaUserId = (this.game as any).ursulaUserId as string | undefined;
        // Iterate players in seat order, starting from the active player (the rules' first player).
        // Skip Ursula entirely in DeepTrouble.
        const all = this.game.getPlayers();
        const activeIdx = Math.max(0, all.indexOf(this.game.getActivePlayer() as Player));
        const ordered = [...all.slice(activeIdx), ...all.slice(0, activeIdx)];
        this.mulliganablePlayers = ordered.filter((p) => isMulliganEligible(p, ursulaUserId));
        if (this.mulliganablePlayers.length === 0) {
            return;
        }
        this.executeSequentialMulligan(this.mulliganablePlayers[0]);
    }

    private executeSequentialMulligan(playerToMulligan: Player) {
        // Create mulligan prompt for current player
        const mulliganPrompt = new SequentialMulliganPrompt(
            this.game,
            playerToMulligan,
            this.firstPlayerMulliganCount
        );

        // Queue the mulligan prompt
        this.game.queueStep(mulliganPrompt);

        // Queue the next step to handle completion and rotation
        this.game.queueSimpleStep(() => this.handleMulliganCompletion(mulliganPrompt), 'handleMulliganCompletion');
    }

    private handleMulliganCompletion(mulliganPrompt: SequentialMulliganPrompt) {
        // Store the mulligan count for the first player
        if (this.currentIndex === 0) {
            this.firstPlayerMulliganCount = mulliganPrompt.getMulliganCount();
        }

        this.currentIndex++;

        if (this.currentIndex < this.mulliganablePlayers.length) {
            const next = this.mulliganablePlayers[this.currentIndex];
            this.game.queueSimpleStep(() => this.executeSequentialMulligan(next), 'continueSequentialMulligan');
        } else {
            // All mulligans complete — reset timers for round start
            this.game.queueSimpleStep(() => this.resetTimersForRoundStart(), 'resetTimersAfterMulligan');
        }
    }

    private resetTimersForRoundStart() {
        const ursulaUserId = (this.game as any).ursulaUserId as string | undefined;
        for (const player of this.game.getPlayers()) {
            // Ursula has no action timer (no socket).
            if (ursulaUserId && ((player as any).state?.id === ursulaUserId || (player as any).isUrsula)) {
                continue;
            }
            player.actionTimer.stop();
            player.actionTimer.start();
            player.actionTimer.pause();
        }
    }
}
