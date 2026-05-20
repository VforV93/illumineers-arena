import { DrySystem } from '../../../gameSystems/DrySystem';
import { GainLoreSystem } from '../../../gameSystems/GainLoreSystem';
import type { ICardWithExertProperty } from '../../card/baseClasses/PlayableCard';
import type { ILocationCard } from '../../card/propertyMixins/LocationProperties';
import { EventName, GainLoreType, PhaseName } from '../../Constants';
import { TriggerHandlingMode } from '../../event/EventWindow';
import { GameEvent } from '../../event/GameEvent';
import type Game from '../../Game';
import { SimpleStep } from '../SimpleStep';
import { Phase, PhaseInitializeMode } from './Phase';


export class SetPhase extends Phase {
    public constructor(game: Game, initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal) {
        super(game, PhaseName.Set);

        const phaseSteps: SimpleStep[] = [];
        if (initializeMode !== PhaseInitializeMode.RollbackToEndOfPhase) {
            phaseSteps.push(new SimpleStep(game, () => this.gainLoreFromLocations(), 'gainLoreFromLocations'));
            phaseSteps.push(new SimpleStep(game, () => this.dryAllCards(), 'dryAllCards'));
        }

        this.initialise(phaseSteps, initializeMode);
    }


    private gainLoreFromLocations() {
        const locationsToGainLore: ILocationCard[] = [];
        const player = this.game.actionPhaseActivePlayer;
        locationsToGainLore.push(...player.getPlayLocations());

        const events = [];
        for (const location of locationsToGainLore) {
            events.push(new GainLoreSystem({ type: GainLoreType.Location, loreAmount: location.getQuestValue(), target: player }).generateEvent(this.game.getFrameworkContext(), { target: player }));
        }
        this.game.queueSimpleStep(() => this.game.openEventWindow(events, TriggerHandlingMode.ResolvesTriggers), 'open event window for gaining quests from locations');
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

        const event = new GameEvent(EventName.OnSetPhase, null, {});
        this.game.queueSimpleStep(() => this.game.openEventWindow(event, TriggerHandlingMode.ResolvesTriggers), 'open event window for Set Phase ending');
    }
}