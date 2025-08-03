import { DrySystem } from '../../../gameSystems/DrySystem';
import type { ICardWithExertProperty } from '../../card/baseClasses/PlayableCard';
import { PhaseName } from '../../Constants';
import { TriggerHandlingMode } from '../../event/EventWindow';
import type Game from '../../Game';
import { SimpleStep } from '../SimpleStep';
import { Phase } from './Phase';


export class SetPhase extends Phase {
    public constructor(game: Game) {
        super(game, PhaseName.Regroup);
        this.initialise([
            new SimpleStep(game, () => this.dryAllCards(), 'dryAllCards'),
            new SimpleStep(game, () => this.endPhase(), 'endPhase')
        ]);
    }

    private dryAllCards() {
        const cardsToDry: ICardWithExertProperty[] = [];

        const player = this.game.actionPhaseActivePlayer;
        cardsToDry.push(...player.getPlayCards());

        new DrySystem({ isSetPhaseDryStep: true }).resolve(
            cardsToDry,
            this.game.getFrameworkContext(),
            TriggerHandlingMode.ResolvesTriggers
        );
    }
}