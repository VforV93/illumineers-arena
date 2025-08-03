import { AbilityRestriction, EventName, PhaseName } from '../../Constants';
import type Game from '../../Game';
import { Phase } from './Phase';
import { SimpleStep } from '../SimpleStep';
// import { VariableResourcePrompt } from '../prompts/VariableResourcePrompt';
import { GameEvent } from '../../event/GameEvent';
import * as GameSystemLibrary from '../../../gameSystems/GameSystemLibrary';
import { DrawSystem } from '../../../gameSystems/DrawSystem';
import { TriggerHandlingMode } from '../../event/EventWindow';
import type { ICardWithExertProperty } from '../../card/baseClasses/PlayableCard';

export class RegroupPhase extends Phase {
    public constructor(game: Game) {
        super(game, PhaseName.Regroup);
        this.initialise([
            new SimpleStep(game, () => this.drawOne(), 'drawOne'),
            // new VariableResourcePrompt(game, 0, 1),
            new SimpleStep(game, () => this.readyAllCards(), 'readyAllCards'),
            new SimpleStep(game, () => this.endPhase(), 'endPhase')
        ]);
    }

    private drawOne() {
        for (const player of this.game.getPlayers()) {
            // create a single event for drawing cards step
            new DrawSystem({ amount: 1 }).resolve(
                player,
                this.game.getFrameworkContext(),
                TriggerHandlingMode.ResolvesTriggers
            );
        }
    }

    private readyAllCards() {
        const cardsToReady: ICardWithExertProperty[] = [];

        for (const player of this.game.getPlayers()) {
            cardsToReady.push(...player.getPlayCards({ condition: (card) => !card.hasRestriction(AbilityRestriction.DoesNotReadyDuringRegroup) }));  // TODO: rename this to ...DuringReadyPhase
            cardsToReady.push(...player.inkwell);
        }

        // create a single event for the ready cards step as well as individual events for readying each card
        const events = [new GameEvent(EventName.OnRegroupPhaseReadyCards, this.game.getFrameworkContext(), {})];
        GameSystemLibrary.ready({ isRegroupPhaseReadyStep: true, target: cardsToReady })
            .queueGenerateEventGameSteps(events, this.game.getFrameworkContext());

        this.game.queueSimpleStep(() => this.game.openEventWindow(events, TriggerHandlingMode.ResolvesTriggers), 'open event window for card readying effects');
    }
}
