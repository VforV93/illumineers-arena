import type { CardTypeFilter } from '../core/Constants';
import { EventName, GameStateChangeRequired, TargetMode, WildcardCardType, ZoneName } from '../core/Constants';
import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Player } from '../core/Player';
import type { IPlayerTargetSystemProperties } from '../core/gameSystem/PlayerTargetSystem';
import { PlayerTargetSystem } from '../core/gameSystem/PlayerTargetSystem';
import type { Card } from '../core/card/Card';
import type { GameSystem } from '../core/gameSystem/GameSystem';
import { DiscardSpecificCardSystem } from './DiscardSpecificCardSystem';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import * as Helpers from '../core/utils/Helpers';
import * as ChatHelpers from '../core/chat/ChatHelpers';
import type { Derivable } from '../core/utils/Helpers';
import { derive } from '../core/utils/Helpers';
import * as Contract from '../core/utils/Contract';
import * as CardSelectorFactory from '../core/cardSelector/CardSelectorFactory';
import { SelectCardMode } from '../core/gameSteps/PromptInterfaces';
import type { GameEvent } from '../core/event/GameEvent';
import type { FormatMessage, MsgArg } from '../core/chat/GameChat';
import { SelectCardSystem } from './SelectCardSystem';

export interface IDiscardCardsFromHandProperties<TContext extends AbilityContext = AbilityContext> extends IPlayerTargetSystemProperties {
    amount: Derivable<number, Player>;
    random?: boolean;

    /* TODO: Add a reveal system to flip over the cards if discarding from an opponent, also in the future
    this may be necessary for a player discarding from their own hands if a card condition or filter exits to keep them honest */
    cardTypeFilter?: CardTypeFilter | CardTypeFilter[];
    cardCondition?: (card: Card, context: AbilityContext) => boolean;

    /** If provided, runs after the discard events resolve, with the discarded cards. Used for "if you do, then ..." flows. */
    ifYouDoWithDiscardedCards?: (context: TContext, discardedCards: Card[]) => GameSystem<TContext>;
}

export class DiscardCardsFromHandSystem<TContext extends AbilityContext = AbilityContext> extends PlayerTargetSystem<TContext, IDiscardCardsFromHandProperties<TContext>> {
    protected override defaultProperties: IDiscardCardsFromHandProperties<TContext> = {
        amount: 1,
        random: false,
        cardTypeFilter: WildcardCardType.Any,
        cardCondition: () => true,
    };

    public override name = 'discard';
    public override readonly eventName = EventName.OnCardsDiscardedFromHand;

    public override queueGenerateEventGameSteps(events: any[], context: TContext, additionalProperties: Partial<IDiscardCardsFromHandProperties<TContext>> = {}): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        for (const player of properties.target as Player[]) {
            const availableHand = player.hand.filter((card) => properties.cardCondition(card, context));

            Contract.assertNonNegative(derive(properties.amount, player));
            const amount = Math.min(availableHand.length, derive(properties.amount, player));

            if (amount === 0) {
                continue;
            }

            // Discarding from an opponent's hand reveals hidden info — flag the snapshot
            // so future rollbacks past this point require opponent confirmation.
            if (player !== context.player) {
                context.game.snapshotManager.setRequiresConfirmationToRollbackCurrentSnapshot(context.player.id);
            }

            if (this.canAffect(player, context, additionalProperties)) {
                events.push(this.generateRetargetedEvent(player, context, additionalProperties));
            }
        }
    }

    public override eventHandler(event, additionalProperties: Partial<IDiscardCardsFromHandProperties<TContext>> = {}): void {
        const context = event.context as TContext;
        const player = event.player as Player;
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        const availableHand = player.hand.filter((card) => properties.cardCondition(card, context));
        const choosingPlayer = player;

        Contract.assertNonNegative(derive(properties.amount, player));
        const amount = Math.min(availableHand.length, derive(properties.amount, player));

        if (amount === 0) {
            return;
        }

        if (amount >= availableHand.length && choosingPlayer.autoSingleTarget) {
            const innerEvents: GameEvent[] = [];
            this.populateInnerEvents(availableHand, player, context, innerEvents, additionalProperties, properties);
            this.sendDiscardMessage(availableHand, choosingPlayer, context, properties.random);
            context.game.queueSimpleStep(() => context.game.openEventWindow(innerEvents), 'open discard inner event window (auto-select)');
            return;
        }

        if (properties.random) {
            const randomCards = Helpers.getRandomArrayElements(availableHand, amount, context.game.randomGenerator);
            const innerEvents: GameEvent[] = [];
            this.populateInnerEvents(randomCards, player, context, innerEvents, additionalProperties, properties);
            this.sendDiscardMessage(randomCards, choosingPlayer, context, true);
            context.game.queueSimpleStep(() => context.game.openEventWindow(innerEvents), 'open discard inner event window (random)');
            return;
        }

        const selector = CardSelectorFactory.create({
            mode: TargetMode.Exactly,
            numCards: amount,
            zoneFilter: ZoneName.Hand,
            controller: EnumHelpers.asRelativePlayer(player, context.player),
            cardCondition: (card) => properties.cardCondition(card, context)
        });

        const abilityStep = context.ability as any;
        if (abilityStep?.getSubAbilityStepContext && (abilityStep.properties?.ifYouDo || abilityStep.properties?.ifYouDoNot)) {
            (context as any).deferIfYouDoSubStep = true;
        }

        context.game.promptForSelect(choosingPlayer, {
            activePromptTitle: `Choose ${amount === 1 ? 'a card' : amount + ' cards'} to discard for ${context.source.titleAndSubtitle}'s effect`,
            source: context.source,
            selector,
            context,
            isOpponentEffect: choosingPlayer !== context.player,
            selectCardMode: amount === 1 ? SelectCardMode.Single : SelectCardMode.Multiple,
            onSelect: (cards) => {
                const discardedCards = Helpers.asArray(cards);
                const innerEvents: GameEvent[] = [];
                this.populateInnerEvents(discardedCards, player, context, innerEvents, additionalProperties, properties);
                this.sendDiscardMessage(discardedCards, choosingPlayer, context);
                context.game.queueSimpleStep(() => {
                    const window = context.game.openEventWindow(innerEvents);
                    if (abilityStep?.getSubAbilityStepContext && (abilityStep.properties?.ifYouDo || abilityStep.properties?.ifYouDoNot)) {
                        window.setSubAbilityStep((resolvedEvents) =>
                            abilityStep.getSubAbilityStepContext(context, resolvedEvents ?? [])
                        );
                    }
                }, 'open discard event window after selecting cards');
                return true;
            }
        });
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context);
        const players = Helpers.asArray(properties.target);

        const effectMessage = (player: Player): FormatMessage => {
            return {
                format: 'make {0} {1}discard {2}',
                args: [
                    player === context.player ? 'themself' : player,
                    properties.random ? 'randomly ' : '',
                    ChatHelpers.pluralize(derive(properties.amount, player), 'a card', 'cards')
                ]
            };
        };

        return [ChatHelpers.formatWithLength(players.length, 'to '), players.map((player) => effectMessage(player))];
    }

    public override canAffectInternal(playerOrPlayers: Player | Player[], context: TContext, additionalProperties: Partial<IDiscardCardsFromHandProperties<TContext>> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        for (const player of Helpers.asArray(playerOrPlayers)) {
            const properties = this.generatePropertiesFromContext(context, additionalProperties);
            const availableHand = player.hand.filter((card) => properties.cardCondition(card, context) && EnumHelpers.cardTypeMatches(card.type, properties.cardTypeFilter));

            if (mustChangeGameState !== GameStateChangeRequired.None && (availableHand.length === 0 || properties.amount === 0)) {
                return false;
            }

            if ((properties.isCost || mustChangeGameState === GameStateChangeRequired.MustFullyResolve) && availableHand.length < derive(properties.amount, player)) {
                return false;
            }

            if (!super.canAffectInternal(player, context, additionalProperties)) {
                return false;
            }
        }
        return true;
    }

    protected override updateEvent(event: GameEvent, target: any, context: TContext, additionalProperties: Partial<IDiscardCardsFromHandProperties<TContext>> = {}): void {
        super.updateEvent(event, target, context, additionalProperties);

        // all the work for this system happens in the eventHandler method and the generated inner discard events,
        // so the top-level discard event should just auto-succeed
        event.condition = () => true;
    }

    private sendDiscardMessage(cards: Card[], player: Player, context: TContext, randomly: boolean = false): void {
        const cardList: string | FormatMessage = cards.length === 0 ? 'no cards' : {
            format: ChatHelpers.formatWithLength(cards.length),
            args: cards
        };

        context.game.addMessage(
            '{0}{1} discards {2}{3} due to {4}{5}',
            player,
            (randomly && cards.length > 0) ? ' randomly' : '',
            cardList,
            cards.length > 0 ? ' from their hand' : '',
            context.source,
            (cards.length === 0 && player.hand.length === 0) ? ' because they had no cards in hand' : ''
        );
    }

    private populateInnerEvents(
        cards: Card[],
        player: Player,
        context: TContext,
        events: GameEvent[],
        additionalProperties: Partial<IDiscardCardsFromHandProperties<TContext>>,
        properties: IDiscardCardsFromHandProperties<TContext>
    ): void {
        cards.forEach((card) => {
            const specificDiscardEvent = new DiscardSpecificCardSystem({ target: card }).generateEvent(context);
            events.push(specificDiscardEvent);
        });

        // A no-handler summary event used only for ifYouDoWithDiscardedCards tracking.
        // We create it without calling updateEvent so its handler stays null — it resolves as a no-op.
        const summaryEvent = this.createEvent(player, context, additionalProperties);
        this.addPropertiesToEvent(summaryEvent, player, context, additionalProperties);
        summaryEvent.condition = () => true;

        const ifYouDo = properties.ifYouDoWithDiscardedCards;
        if (ifYouDo) {
            const followUpSystem = ifYouDo(context, cards);
            if (followUpSystem instanceof SelectCardSystem) {
                summaryEvent.addCleanupHandler(() => {
                    const followUpEvents: GameEvent[] = [];
                    followUpSystem.queueGenerateEventGameSteps(followUpEvents, context);
                    if (followUpEvents.length > 0) {
                        context.game.queueSimpleStep(() => {
                            context.game.openEventWindow(followUpEvents);
                        }, 'resolve discard follow-up effect');
                    }
                });
            } else {
                summaryEvent.setContingentEventsGenerator(() => {
                    const followUpEvents: GameEvent[] = [];
                    followUpSystem.queueGenerateEventGameSteps(followUpEvents, context);
                    return followUpEvents;
                });
            }
        }

        events.push(summaryEvent);
    }
}
