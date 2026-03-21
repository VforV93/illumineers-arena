import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { GameStateChangeRequired, MetaEventName } from '../core/Constants';
import type { IDisplayCardsOrderProperties } from '../core/gameSteps/PromptInterfaces';
import type { IPlayerTargetSystemProperties } from '../core/gameSystem/PlayerTargetSystem';
import { PlayerTargetSystem } from '../core/gameSystem/PlayerTargetSystem';
import type { Player } from '../core/Player';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';

export interface IDisplayCardsForOrderingSystemProperties extends IDisplayCardsOrderProperties, IPlayerTargetSystemProperties {}

export class DisplayCardsForOrderingSystem<TContext extends AbilityContext = AbilityContext> extends PlayerTargetSystem<
    TContext,
    IDisplayCardsForOrderingSystemProperties
> {
    public override readonly name = 'displayCardsForOrdering';
    public override readonly effectDescription = 'choose the order of displayed cards';
    public override readonly eventName = MetaEventName.NoAction;

    public override defaultTargets(context: TContext): Player[] {
        return [context.player];
    }

    public override generatePropertiesFromContext(
        context: TContext,
        additionalProperties: Partial<IDisplayCardsForOrderingSystemProperties> = {}
    ): IDisplayCardsForOrderingSystemProperties {
        const properties = super.generatePropertiesFromContext(context, additionalProperties) as IDisplayCardsForOrderingSystemProperties;
        if (properties.orderCount != null) {
            const n = typeof properties.orderCount === 'function' ? properties.orderCount(context) : properties.orderCount;
            const take = Math.max(0, Math.floor(n));
            const deckOwner = Helpers.asArray(properties.target)[0] ?? context.player;
            properties.displayCards = deckOwner.drawDeck.slice(0, Math.min(take, deckOwner.drawDeck.length));
        }
        if (properties.displayCards == null) {
            properties.displayCards = [];
        }
        return properties;
    }

    public override eventHandler(event): void {
        if (event.promptHandler) {
            event.promptHandler();
        }
    }

    public override canAffectInternal(
        player: Player,
        context: TContext,
        additionalProperties: Partial<IDisplayCardsForOrderingSystemProperties> = {},
        mustChangeGameState = GameStateChangeRequired.None
    ): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        if (properties.displayCards.length === 0) {
            return false;
        }
        if (!properties.orderedCardsHandler && !properties.orderedCardsImmediateEffect) {
            return false;
        }
        return super.canAffectInternal(player, context, additionalProperties, mustChangeGameState);
    }

    protected override addPropertiesToEvent(
        event: any,
        player: Player,
        context: TContext,
        additionalProperties: Partial<IDisplayCardsForOrderingSystemProperties> = {}
    ): void {
        super.addPropertiesToEvent(event, player, context, additionalProperties);
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        Contract.assertTrue(
            properties.orderedCardsHandler != null || properties.orderedCardsImmediateEffect != null,
            'DisplayCardsForOrderingSystem requires orderedCardsHandler and/or orderedCardsImmediateEffect'
        );

        event.promptHandler = () =>
            context.game.promptDisplayCardsForOrdering(player, {
                activePromptTitle: properties.activePromptTitle,
                waitingPromptTitle: properties.waitingPromptTitle,
                promptTitle: properties.promptTitle,
                displayCards: properties.displayCards,
                source: properties.source,
                orderedCardsHandler: (orderedCards: Card[]) => {
                    properties.orderedCardsHandler?.(orderedCards);
                    this.queueOrderedCardsImmediateEffect(properties, orderedCards, context);
                }
            });
    }

    private queueOrderedCardsImmediateEffect(
        properties: IDisplayCardsForOrderingSystemProperties,
        orderedCards: Card[],
        context: TContext
    ): void {
        const gameSystem = properties.orderedCardsImmediateEffect;
        if (!gameSystem || orderedCards.length === 0) {
            return;
        }

        const targets = properties.reverseOrderedCardsImmediateEffectTargets ? [...orderedCards].reverse() : orderedCards;
        const events = [];
        gameSystem.setDefaultTargetFn(() => targets);
        gameSystem.queueGenerateEventGameSteps(events, context);

        context.game.queueSimpleStep(() => {
            context.game.openEventWindow(events);
        }, 'resolve ordered cards immediate effect');
    }
}
