import type Game from '../../Game';
import type { Player } from '../../Player';
import { UiPrompt } from './UiPrompt';

export abstract class SinglePlayerPrompt extends UiPrompt {
    public abstract completionCondition(player: Player): boolean;
    protected player: Player;

    public constructor(game: Game, player: Player) {
        super(game);
        this.player = player;
    }

    public override activeCondition(player: Player) {
        return player === this.player;
    }

    public override isComplete() {
        return this.completionCondition(this.player);
    }
}
