import type Game from '../../Game';
import { Phase } from './Phase';
import { SimpleStep } from '../SimpleStep';
import { PhaseName } from '../../Constants';
import { SequentialMulliganStep } from '../SequentialMulliganStep';

export class SetupPhase extends Phase {
    public constructor(game: Game) {
        const name = PhaseName.Setup;
        super(game, name);
        this.game.currentPhase = name;
        this.pipeline.initialise([
            new SimpleStep(game, () => this.drawStartingHands(), 'drawStartingHands'),
            new SequentialMulliganStep(game),
            // new InkPrompt(game, 1),

            // there aren't clear game rules yet for resolving events that trigger during the setup step, so we skip the event window here
            new SimpleStep(game, () => this.endPhase(true), 'endPhase')
        ]);
    }

    private drawStartingHands() {
        // TODO: convert these to use systems
        const ursulaUserId = (this.game as any).ursulaUserId as string | undefined;
        for (const player of this.game.getPlayers()) {
            player.shuffleDeck();
            // DeepTrouble: Ursula doesn't draw an opening hand — she draws on her first turn
            // per the published rules. Match by user id (isUrsula is set post-init by Lobby).
            if (ursulaUserId && ((player as any).state?.id === ursulaUserId || (player as any).isUrsula)) {
                continue;
            }
            player.drawCardsToHand(player.getStartingHandSize());
        }
    }
}
