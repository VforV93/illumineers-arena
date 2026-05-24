// allow block comments without spaces so we can have compact jsdoc descriptions in this file
/* eslint @stylistic/lines-around-comment: off */

import type { AbilityContext } from '../core/ability/AbilityContext.js';
import type { Card } from '../core/card/Card.js';
import { DeckZoneDestination, EventName, TargetMode, ZoneName } from '../core/Constants.js';
import type { GameEvent } from '../core/event/GameEvent.js';
import type { GameSystem } from '../core/gameSystem/GameSystem.js';
import type { IPlayerTargetSystemProperties } from '../core/gameSystem/PlayerTargetSystem.js';
import { PlayerTargetSystem } from '../core/gameSystem/PlayerTargetSystem.js';
import type { Player } from '../core/Player.js';
import * as Contract from '../core/utils/Contract.js';
import * as ChatHelpers from '../core/chat/ChatHelpers.js';
import type { IDisplayCardsOrderProperties, IDisplayCardsSelectProperties } from '../core/gameSteps/PromptInterfaces.js';
import type { DeckZone } from '../core/zone/DeckZone.js';
import { MoveCardSystem } from './MoveCardSystem.js';
import { ShuffleDeckSystem } from './ShuffleDeckSystem';

type Derivable<T, TContext extends AbilityContext = AbilityContext> = T | ((context: TContext) => T);

export interface ISearchDeckProperties<TContext extends AbilityContext = AbilityContext> extends IPlayerTargetSystemProperties {
    targetMode?: TargetMode.UpTo | TargetMode.Single | TargetMode.UpToVariable | TargetMode.Unlimited;
    activePromptTitle?: string;

    /** The number of cards from the top of the deck to search, or a function to determine how many cards to search. Default is -1, which indicates the whole deck. */
    searchCount?: number | ((context: TContext) => number);
    canChooseFewer?: boolean;

    /** The number of cards to select from the search, or a function to determine how many cards to select. Default is 1. The targetMode will interact with this to determine the min/max number of cards to retrieve. */
    selectCount?: number | ((context: TContext) => number);
    revealSelected?: boolean;
    shuffleWhenDone?: boolean | ((context: TContext) => boolean);
    title?: string;

    message?: string;
    player?: Player;
    choosingPlayer?: Player;
    messageArgs?: (context: TContext, cards: Card[]) => any | any[];

    /** This determines what to do with the selected cards (if a custom selectedCardsHandler is not provided). */
    selectedCardsImmediateEffect?: GameSystem<TContext>;

    /** Used to override default logic for handling the selected cards. The default utilizes the selectedCardsImmediateEffect */
    selectedCardsHandler?: (context: TContext, event: any, cards: Card[]) => void;

    /** This determines what to do with the remaining cards (if a custom remainingCardsHandler is not provided). */
    remainingCardsImmediateEffect?: GameSystem<TContext>;

    /**
     * When true, pass remaining (ordered) cards to `remainingCardsImmediateEffect` in reverse array order.
     * Use with `moveToTopOfDeck` when the first card in the player's order should stay the top of the deck.
     */
    reverseRemainingCardsImmediateEffectTargets?: boolean;

    /** Used to override default logic for handling the remaining cards. Otherwise it will fall back to a specified remainingCardsImmediateEffect.  If neither is set, cards are placed on the bottom of the deck. */
    remainingCardsHandler?: (context: TContext, event: any, cards: Card[]) => void;

    /** Used for filtering selection based on things like trait, type, etc. */
    cardCondition?: (card: Card, context: TContext) => boolean;
    chooseNothingImmediateEffect?: GameSystem<TContext>;
    multiSelectCondition?: (card: Card, currentlySelectedCards: Card[], context: TContext) => boolean;

    /** When true, the player is prompted to drag-and-drop remaining cards into their preferred order before they are placed on the bottom of the deck. Only active when cardsToMove.length > 1. */
    orderRemainingCards?: boolean;
}

export class SearchDeckSystem<TContext extends AbilityContext = AbilityContext, TProperties extends ISearchDeckProperties<TContext> = ISearchDeckProperties<TContext>> extends PlayerTargetSystem<TContext, TProperties> {
    public override readonly name = 'deckSearch';
    public override readonly eventName = EventName.OnDeckSearch;

    protected override defaultProperties: ISearchDeckProperties = {
        searchCount: -1,
        selectCount: 1,
        targetMode: TargetMode.UpTo,
        selectedCardsHandler: null,
        chooseNothingImmediateEffect: null,
        shuffleWhenDone: false,
        revealSelected: true,
        cardCondition: () => true,
        multiSelectCondition: () => true,
        remainingCardsHandler: null,
        remainingCardsImmediateEffect: null,
        orderRemainingCards: false
    };

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public override eventHandler(event): void { }

    public override hasLegalTarget(context: TContext, additionalProperties: Partial<TProperties> = {}): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        if (this.computeSearchCount(properties.searchCount, context) === 0) {
            return false;
        }
        const player = properties.player || context.player;
        return this.getDeck(player).length > 0 && super.canAffectInternal(player, context);
    }

    public override generatePropertiesFromContext(context: TContext, additionalProperties: Partial<TProperties> = {}) {
        const properties = super.generatePropertiesFromContext(context, additionalProperties);

        properties.cardCondition = properties.cardCondition || (() => true);
        return properties;
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context);
        const searchCountAmount = this.computeSearchCount(properties.searchCount, context);
        const message =
        searchCountAmount > 0
            ? 'look at the top {0} of their deck'
            : 'search their deck';
        return [message, [ChatHelpers.pluralize(searchCountAmount, 'card', 'cards')]];
    }

    public override defaultTargets(context: TContext): Player[] {
        return [context.player];
    }

    protected override addPropertiesToEvent(event: any, player: Player, context: TContext, additionalProperties: Partial<TProperties>): void {
        const { searchCount } = this.generatePropertiesFromContext(context, additionalProperties);
        const searchCountAmount = this.computeSearchCount(searchCount, context);
        super.addPropertiesToEvent(event, player, context, additionalProperties);
        event.amount = searchCountAmount;
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<TProperties> = {}): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const player = properties.player || context.player;
        const event = this.generateRetargetedEvent(player, context, additionalProperties) as any;
        const deckLength = this.getDeck(player).length;
        const amount = event.amount === -1 ? deckLength : (event.amount > deckLength ? deckLength : event.amount);
        const cards = this.getDeck(player).slice(0, amount);
        this.promptSelectCards(event, additionalProperties, cards, new Set());
        events.push(event);
        // Searching a deck reveals card positions / contents — flag the snapshot so future
        // rollbacks past this point require confirmation.
        context.game.snapshotManager.setRequiresConfirmationToRollbackCurrentSnapshot(player.id);
    }

    private getNumCards(numCards: Derivable<number>, context: TContext): number {
        return typeof numCards === 'function' ? numCards(context) : numCards;
    }

    /** Max number of cards the selection prompt allows (used e.g. to skip "takes nothing" when `selectCount` is 0). */
    private getResolvedSelectAmount(properties: ISearchDeckProperties, context: AbilityContext): number {
        switch (properties.targetMode) {
            case TargetMode.UpTo:
            case TargetMode.UpToVariable: {
                const selectCount = properties.selectCount;
                return typeof selectCount === 'function'
                    ? (selectCount as (c: AbilityContext) => number)(context)
                    : selectCount;
            }
            case TargetMode.Single:
                return 1;
            case TargetMode.Unlimited:
                return -1;
            default:
                Contract.fail(`Invalid targetMode: ${properties.targetMode}`);
        }
    }

    private computeSearchCount(searchCount: Derivable<number>, context: TContext): number {
        return typeof searchCount === 'function' ? searchCount(context) : searchCount;
    }

    private shouldShuffle(shuffle: Derivable<boolean>, context: TContext): boolean {
        return typeof shuffle === 'function' ? shuffle(context) : shuffle;
    }

    private getDeck(player: Player): Card[] {
        return player.drawDeck;
    }

    private promptSelectCards(event: any, additionalProperties: Partial<TProperties>, cards: Card[], selectedCards: Set<Card>): void {
        const context: TContext = event.context;
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        let selectAmount: number;
        const choosingPlayer = properties.choosingPlayer || event.player;

        switch (properties.targetMode) {
            case TargetMode.UpTo:
            case TargetMode.UpToVariable:
                selectAmount = this.getNumCards(properties.selectCount, context);
                break;
            case TargetMode.Single:
                selectAmount = 1;
                break;
            case TargetMode.Unlimited:
                selectAmount = -1; // TODO: do we need to use a large number?
                break;
            default:
                Contract.fail(`Invalid targetMode: ${properties.targetMode}`);
        }

        let title = properties.activePromptTitle;
        if (!properties.activePromptTitle) {
            title = 'Select a card' + (properties.revealSelected ? ' to reveal' : '');
            if (selectAmount < 0 || selectAmount > 1) {
                title =
                    `Select ${selectAmount < 0 ? 'all' : 'up to ' + selectAmount} cards` +
                    (properties.revealSelected ? ' to reveal' : '');

                if (selectAmount > 1 && !properties.canChooseFewer) {
                    title = `Select ${selectAmount} cards` + (properties.revealSelected ? ' to reveal' : '');
                }
            }
        }

        const promptProperties = this.buildPromptProperties(
            cards,
            properties,
            context,
            title,
            selectAmount,
            event,
            additionalProperties
        );

        if (promptProperties === null) {
            // Returns null when there are no selectable cards; complete without prompting
            this.onSearchComplete(properties, context, event, [], cards);
            return;
        }

        context.game.promptDisplayCardsForSelection(choosingPlayer, promptProperties);
    }

    protected buildPromptProperties(
        cards: Card[],
        properties: ISearchDeckProperties<TContext>,
        context: TContext,
        title: string,
        selectAmount: number,
        event: any,
        additionalProperties: Partial<TProperties>
    ): IDisplayCardsSelectProperties | null {
        return {
            activePromptTitle: title,
            source: context.source,
            displayCards: cards,
            maxCards: selectAmount,
            canChooseFewer: properties.canChooseFewer ?? true,
            validCardCondition: (card: Card) =>
                properties.cardCondition(card, context) &&
                (!properties.selectedCardsImmediateEffect || properties.selectedCardsImmediateEffect.canAffect(card, context, additionalProperties)),
            selectedCardsHandler: (selectedCards: Card[]) =>
                this.onSearchComplete(properties, context, event, selectedCards, cards),
            multiSelectCondition: (card: Card, currentlySelectedCards: Card[]) =>
                properties.multiSelectCondition(card, currentlySelectedCards, context)
        };
    }

    protected onSearchComplete(properties: ISearchDeckProperties, context: TContext, event: any, selectedCards: Card[], allCards: Card[]): void {
        event.selectedCards = selectedCards;
        context.selectedPromptCards = Array.from(selectedCards);

        const selectedCardsSet = new Set(selectedCards);

        const cardsToMove = allCards.filter((card) => !selectedCardsSet.has(card));

        if (properties.orderRemainingCards && cardsToMove.length > 1) {
            // Queue the ordering prompt; remaining-cards handling happens inside its callback
            const choosingPlayer = properties.choosingPlayer || event.player;
            context.game.queueSimpleStep(() => {
                const orderProperties: IDisplayCardsOrderProperties = {
                    activePromptTitle: 'Choose the order for the remaining cards',
                    waitingPromptTitle: 'Waiting for opponent to order cards',
                    source: context.source,
                    displayCards: cardsToMove,
                    orderedCardsHandler: (orderedCards: Card[]) => {
                        if (properties.remainingCardsHandler !== null) {
                            properties.remainingCardsHandler(context, event, orderedCards);
                        } else if (properties.remainingCardsImmediateEffect !== null) {
                            this.remainingCardsImmediateEffectHandler(properties, context, event, orderedCards);
                        } else {
                            this.remainingCardsDefaultHandler(context, event, orderedCards, false);
                        }
                    }
                };
                context.game.promptDisplayCardsForOrdering(choosingPlayer, orderProperties);
            }, 'order remaining cards');
        } else {
            // Handle remaining cards immediately (default path, no ordering prompt)
            if (properties.remainingCardsHandler !== null) {
                properties.remainingCardsHandler(context, event, cardsToMove);
            } else if (properties.remainingCardsImmediateEffect !== null) {
                this.remainingCardsImmediateEffectHandler(properties, context, event, cardsToMove);
            } else {
                this.remainingCardsDefaultHandler(context, event, cardsToMove, true);
            }
        }

        this.searchCompleteHandler(properties, context, event, selectedCardsSet);
        if (properties.selectedCardsHandler === null) {
            this.selectedCardsDefaultHandler(properties, context, event, selectedCardsSet);
        } else {
            properties.selectedCardsHandler(context, event, selectedCards);
        }

        if (this.shouldShuffle(properties.shuffleWhenDone, context)) {
            context.game.openEventWindow([
                new ShuffleDeckSystem({}).generateEvent(context)
            ]);
        }
    }

    private remainingCardsDefaultHandler(context: TContext, event: any, cardsToMove: Card[], shuffleBeforeMoveToBottom: boolean) {
        if (cardsToMove.length === 0) {
            return;
        }
        const moveSystem = new MoveCardSystem({
            destination: DeckZoneDestination.DeckBottom,
            shuffleMovedCards: shuffleBeforeMoveToBottom,
            suppressEffectChatMessage: true
        });
        moveSystem.setDefaultTargetFn(() => cardsToMove);
        const events = [];
        moveSystem.queueGenerateEventGameSteps(events, context);
        const count = cardsToMove.length;
        const deckOwner = event.player;
        context.game.queueSimpleStep(() => {
            context.game.openEventWindow(events);
            context.game.queueSimpleStep(() => {
                context.game.addMessage(
                    '{0} puts {1} card{2} on the bottom of their deck',
                    deckOwner,
                    count,
                    count > 1 ? 's' : ''
                );
            }, 'search deck remaining cards chat');
        }, 'move remaining search cards to deck bottom');
    }

    private remainingCardsImmediateEffectHandler(properties: ISearchDeckProperties, context: TContext, event: any, remainingCards: Card[]): void {
        const gameSystem = properties.remainingCardsImmediateEffect;
        if (gameSystem && remainingCards.length > 0) {
            const targets = properties.reverseRemainingCardsImmediateEffectTargets ? [...remainingCards].reverse() : remainingCards;
            const events = [];
            gameSystem.setDefaultTargetFn(() => targets);
            gameSystem.queueGenerateEventGameSteps(events, context);

            context.game.queueSimpleStep(() => {
                context.game.openEventWindow(events);
            }, 'resolve effect on remaining cards');
        }
    }

    private selectedCardsDefaultHandler(properties: ISearchDeckProperties, context: TContext, event: any, selectedCards: Set<Card>): void {
        const gameSystem = properties.selectedCardsImmediateEffect;
        const targetDeckOwner = properties.player || context.player;
        if (gameSystem && selectedCards.size > 0) {
            const selectedArray = Array.from(selectedCards);

            const deckZone = targetDeckOwner.getZone(ZoneName.Deck) as DeckZone;
            deckZone.moveCardsToSearching(selectedArray, event);

            const events = [];
            gameSystem.setDefaultTargetFn(() => selectedArray);
            gameSystem.queueGenerateEventGameSteps(events, context);

            context.game.queueSimpleStep(() => {
                context.game.openEventWindow(events);
            }, 'resolve effect on searched cards');
        }
    }

    private searchCompleteHandler(properties: ISearchDeckProperties, context: TContext, event: any, selectedCards: Set<Card>): void {
        const choosingPlayer = properties.choosingPlayer || event.player;
        if (selectedCards.size > 0 && properties.message) {
            const args = properties.messageArgs ? properties.messageArgs(context, Array.from(selectedCards)) : [];
            return context.game.addMessage(properties.message, ...args);
        }

        if (selectedCards.size === 0) {
            if (this.getResolvedSelectAmount(properties, context) === 0) {
                return;
            }
            return this.chooseNothingHandler(properties, context, event);
        }

        if (properties.revealSelected) {
            // Emit a REVEAL_CARD animation event for each selected card so the client
            // shows the card flying from the deck to the right-side reveal panel.
            // Guard against duplicates in the same game tick.
            const alreadyEmittedCardIds = new Set<string>(
                (context.game.clientUIProperties.animationEvents as Array<{ type: string; payload: { cardId?: string } }>)
                    .filter((e) => e.type === 'REVEAL_CARD')
                    .map((e) => e.payload.cardId)
                    .filter(Boolean) as string[]
            );
            for (const card of selectedCards) {
                if (!alreadyEmittedCardIds.has(card.uuid)) {
                    context.game.addAnimationEvent({
                        type: 'REVEAL_CARD',
                        payload: {
                            cardId: card.uuid,
                            cardDefinitionId: card.id,
                            controllerId: card.controller.id,
                            revealedFromZone: ZoneName.Deck,
                            sourceCardName: context.source?.titleAndSubtitle ?? null,
                        },
                    });
                    alreadyEmittedCardIds.add(card.uuid);
                }
            }
            return context.game.addMessage('{0} selects {1}', choosingPlayer, Array.from(selectedCards));
        }

        context.game.addMessage(
            '{0} selects {1} {2}',
            choosingPlayer,
            selectedCards.size,
            selectedCards.size > 1 ? 'cards' : 'card'
        );
    }

    private chooseNothingHandler(properties: ISearchDeckProperties, context: TContext, event: any) {
        const choosingPlayer = properties.choosingPlayer || event.player;
        context.game.addMessage('{0} takes nothing', choosingPlayer);
        if (properties.chooseNothingImmediateEffect) {
            context.game.queueSimpleStep(() => {
                if (properties.chooseNothingImmediateEffect.hasLegalTarget(context)) {
                    properties.chooseNothingImmediateEffect.resolve(null, context);
                }
            }, 'Choose nothing');
        }
    }
}