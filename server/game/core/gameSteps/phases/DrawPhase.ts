import { DrawSystem } from '../../../gameSystems/DrawSystem';
import { PhaseName } from '../../Constants';
import { TriggerHandlingMode } from '../../event/EventWindow';
import type Game from '../../Game';
import { SimpleStep } from '../SimpleStep';
import { Phase } from './Phase';


export class DrawPhase extends Phase {
    public constructor(game: Game) {
        super(game, PhaseName.Draw);
        this.initialise([
            new SimpleStep(game, () => this.drawOne(), 'drawOne'),
            new SimpleStep(game, () => this.endPhase(), 'endPhase')
        ]);
    }

    private drawOne() {
        const player = this.game.actionPhaseActivePlayer;

        // create a single event for drawing cards step
        new DrawSystem({ amount: 1 }).resolve(
            player,
            this.game.getFrameworkContext(),
            TriggerHandlingMode.ResolvesTriggers
        );
    }
}