import { DrawSystem } from '../../../gameSystems/DrawSystem';
import { AbilityRestriction, GameEndReason, PhaseName } from '../../Constants';
import { TriggerHandlingMode } from '../../event/EventWindow';
import type Game from '../../Game';
import { SimpleStep } from '../SimpleStep';
import { Phase } from './Phase';


export class DrawPhase extends Phase {
    public constructor(game: Game) {
        super(game, PhaseName.Draw);
        this.initialise([
            new SimpleStep(game, () => this.drawOne(), 'drawOne'),
        ]);
    }

    private drawOne() {
        const player = this.game.actionPhaseActivePlayer;

        if (player.hasRestriction(AbilityRestriction.SkipDrawStep)) {
            this.game.addMessage('{0} skips their draw step', player);
            return;
        }

        if (player.drawDeck.length === 0) {
            this.game.addMessage('{0} cannot draw a card and loses the game', player);
            this.game.endGame(player.opponent, GameEndReason.DeckOut);
            return;
        }

        // create a single event for drawing cards step
        new DrawSystem({ amount: 1 }).resolve(
            player,
            this.game.getFrameworkContext(player),
            TriggerHandlingMode.ResolvesTriggers
        );
    }
}