import type { AbilityContext } from '../core/ability/AbilityContext';
import { PlayerAction } from '../core/ability/PlayerAction';
import type { Card } from '../core/card/Card';
import { AbilityPermission, AbilityRestriction, CardActionType, EventName, RelativePlayer, ZoneName } from '../core/Constants';
import { TriggerHandlingMode } from '../core/event/EventWindow';
import { GameEvent } from '../core/event/GameEvent';
import type Game from '../core/Game';
import { InkCardSystem } from '../gameSystems/InkCardSystem';
import type { IActionTargetResolver } from '../TargetInterfaces';


export interface IInkActionProperties {
    title?: string;
    triggerHandlingMode?: TriggerHandlingMode;
    targetResolver?: IActionTargetResolver;
}

export type InkContext = AbilityContext;

export class InkAction extends PlayerAction {
    public constructor(game: Game, card: Card, properties: IInkActionProperties) {
        const propertiesWithDefaults = {
            title: 'Ink',
            triggerHandlingMode: TriggerHandlingMode.ResolvesTriggers,
            ...properties
        };

        super(
            game,
            card,
            propertiesWithDefaults.title,
            [],
            propertiesWithDefaults.targetResolver,
            propertiesWithDefaults.triggerHandlingMode
        );
    }

    public override getActionType(): CardActionType {
        return CardActionType.Ink;
    }

    public override executeHandler(context: InkContext): void {
        const properties = {
            targetPlayer: RelativePlayer.Self,
            readyResource: true,
            reduceInkableCards: true,
            isVisible: true
        };

        const inkEvents = [
            new InkCardSystem(properties).generateEvent(context),
            this.generateOnInkEvent(context)
        ];

        context.game.openEventWindow(inkEvents);
    }

    public override displayMessage(context: AbilityContext): void {
        context.game.addMessage('{0} puts a card into their inkwell', context.player);
    }

    protected generateOnInkEvent(context: InkContext): GameEvent {
        return new GameEvent(EventName.OnInk, context, {
            player: context.player,
            card: context.source,
            originalZone: context.source.zoneName
        });
    }

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (context.player !== context.source.controller) {
            return 'player';
        }
        const isInHand = context.source.zoneName === ZoneName.Hand;
        const canInkFromDiscard = context.player.hasPermission(AbilityPermission.CanInkFromDiscard);
        const isInDiscard = context.source.zoneName === ZoneName.Discard;
        const zoneAllowed = isInHand || (canInkFromDiscard && isInDiscard);
        if (!ignoredRequirements.includes('zone') && !zoneAllowed) {
            return 'zone';
        }
        if (
            context.player.hasRestriction(AbilityRestriction.Ink, context) ||
            context.player.numInkableCards <= 0
        ) {
            return 'restriction';
        }
        if (!context.source.inkable) {
            return 'inkable';
        }

        return super.meetsRequirements(context, ignoredRequirements);
    }
}