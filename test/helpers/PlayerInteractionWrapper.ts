import { ICardWithExertProperty } from '../../server/game/core/card/baseClasses/PlayableCard';
import { Card } from '../../server/game/core/card/Card';
import { ICharacterCard } from '../../server/game/core/card/propertyMixins/CharacterProperties';
import { ICardWithDamageProperty } from '../../server/game/core/card/propertyMixins/Damage';
import { ICardWithFreshInkProperty } from '../../server/game/core/card/propertyMixins/FreshInk';
import { IItemCard } from '../../server/game/core/card/propertyMixins/ItemProperties';
import { ILocationCard } from '../../server/game/core/card/propertyMixins/LocationProperties';
import { ICardWithUnderZoneProperty } from '../../server/game/core/card/propertyMixins/UnderZone';
import { DeckZoneDestination, KeywordName, WildcardZoneName, ZoneFilter, ZoneName } from '../../server/game/core/Constants';
import Game from '../../server/game/core/Game';
import { Player } from '../../server/game/core/Player';
import { Deck } from '../../server/utils/deck/Deck';
import GameFlowWrapper from './GameFlowWrapper.js';
import TestSetupError from './TestSetupError.js';
import Util from './Util';

export class PlayerInteractionWrapper {
    public game: Game;
    public player: Player;
    public testContext: GameFlowWrapper;

    public constructor(game: Game, player: Player, testContext: GameFlowWrapper) {
        this.game = game;
        this.player = player;
        this.testContext = testContext;
    }

    public get name() {
        return this.player.user.username;
    }

    public get lore() {
        return this.player.lore;
    }

    public get exertedInkCount() {
        return this.player.exertedInkCount;
    }


    public selectDeck(deck: Deck) {
        this.game.selectDeck(this.player.id, deck);
    }

    public clickPrompt(text: string | number) {
        text = text.toString();
        const currentPrompt = this.player.currentPrompt();
        const promptButton = currentPrompt.buttons.find(
            (button) => button.text.toString().toLowerCase() === text.toLowerCase()
        );

        if (!promptButton || promptButton.disabled) {
            throw new TestSetupError(
                `Couldn't click on '${text}' for ${this.player.name}. Current prompt is:\n${Util.formatBothPlayerPrompts(this.testContext)}`
            );
        }

        this.game.menuButton(this.player.id, promptButton.arg, promptButton.uuid, promptButton.method);
        this.game.continue();
    }

    /**
     * Submits the ordering for a DisplayCardsForOrderingPrompt.
     * Sends comma-separated card UUIDs to the prompt in the specified order.
     * @param orderedCards - optional array of cards in the desired order. If omitted, accepts the default display order.
     */
    public chooseCardOrder(orderedCards?: Card[]) {
        const currentPrompt = this.player.currentPrompt();

        if (currentPrompt.promptType !== 'orderCards') {
            throw new TestSetupError(
                `Expected an orderCards prompt for ${this.player.name}, but current prompt is:\n${Util.formatBothPlayerPrompts(this.testContext)}`
            );
        }

        let uuids: string;
        if (orderedCards) {
            uuids = orderedCards.map((card) => card.uuid).join(',');
        } else {
            // Accept the default display order
            uuids = currentPrompt.displayCards.map((dc) => dc.cardUuid).join(',');
        }

        this.game.menuButton(this.player.id, uuids, currentPrompt.promptUuid, 'menuButton');
        this.game.continue();
    }

    public chooseListOption(text: any) {
        const currentPrompt = this.player.currentPrompt();
        if (!currentPrompt.dropdownListOptions.includes(text)) {
            throw new TestSetupError(
                `Couldn't choose list option '${text}' for ${this.player.name}. Current prompt is:\n${Util.formatBothPlayerPrompts(this.testContext)}`
            );
        }

        // @ts-ignore
        this.game.menuButton(this.player.id, text, currentPrompt.promptUuid);
        this.game.continue();
        // this.checkUnserializableGameState();
    }

    /**
     * Clicks a per-card button in a DisplayCardsWithButtons prompt.
     * Used for prompts like lookAtAndChooseOption where each displayed card has action buttons.
     * @param card - the card displayed in the prompt (or the first/only display card if null)
     * @param text - the button text to click (e.g. 'Put on top', 'Put on bottom')
     */
    public clickPerCardButton(text: string, card?: Card) {
        text = text.toString();
        const currentPrompt = this.player.currentPrompt();

        const perCardButton = currentPrompt.perCardButtons?.find(
            (button) => button.text.toString().toLowerCase() === text.toLowerCase()
        );

        if (!perCardButton || perCardButton.disabled) {
            throw new TestSetupError(
                `Couldn't click per-card button '${text}' for ${this.player.name}. Current prompt is:\n${Util.formatBothPlayerPrompts(this.testContext)}`
            );
        }

        let cardUuid: string;
        if (card) {
            cardUuid = card.uuid;
        } else {
            // Use the first display card when only one card is shown
            const displayCard = currentPrompt.displayCards?.[0];
            if (!displayCard) {
                throw new TestSetupError(
                    `No display cards found when clicking per-card button '${text}' for ${this.player.name}. Current prompt is:\n${Util.formatBothPlayerPrompts(this.testContext)}`
                );
            }
            cardUuid = displayCard.cardUuid;
        }

        this.game.perCardMenuButton(this.player.id, perCardButton.arg, cardUuid, currentPrompt.promptUuid, perCardButton.command);
        this.game.continue();
    }

    public setDistributeHealingPromptState(cardDistributionMap: Map<Card, number>) {
        this.setDistributeAmongTargetsPromptState(cardDistributionMap, 'distributeHealing');
    }

    public setMoveDamagePromptState(cardDistributionMap: Map<Card, number>) {
        this.setDistributeAmongTargetsPromptState(cardDistributionMap, 'moveDamage');
    }

    public setDistributeInkPromptState(cardDistributionMap: Map<Card, number>) {
        this.setDistributeAmongTargetsPromptState(cardDistributionMap, 'distributeInk');
    }

    private setDistributeAmongTargetsPromptState(cardDistributionMap, type) {
        const currentPrompt = this.player.currentPrompt();

        const cardDistributionArray = [...cardDistributionMap].map(([card, amount]) => ({
            uuid: card.uuid,
            amount
        }));

        const promptResults = {
            valueDistribution: cardDistributionArray,
            type
        };

        this.game.statefulPromptResults(this.player.id, promptResults, currentPrompt.promptUuid);
        this.game.continue();
        // this.checkUnserializableGameState();
    }

    public hasPrompt(title: string): boolean {
        const currentPrompt = this.player.currentPrompt();

        // TODO: `menuTitle` and `promptTitle` were functions or strings, here only string are supported
        const menuTitle = currentPrompt.menuTitle;
        const promptTitle = currentPrompt.promptTitle;

        return (
            !!currentPrompt &&
            (menuTitle && menuTitle.toLowerCase() === title.toLowerCase()) ||
            (menuTitle && (menuTitle.replace('(because you are choosing from a hidden zone you may choose nothing)', '').trim()
                .toLowerCase() === title.toLowerCase())) ||
                (promptTitle && promptTitle.toLowerCase() === title.toLowerCase())
        );
    }

    public clickCardInDisplayCardPrompt(card, allowClickUnselectable = false) {
        Util.checkNullCard(card);

        const currentPrompt = this.player.currentPrompt();

        const clickingCard = currentPrompt.displayCards.find(
            (cardEntry) => cardEntry.cardUuid === card.uuid
        );

        if (!clickingCard || (!allowClickUnselectable && (clickingCard.selectionState === 'unselectable' || clickingCard.selectionState === 'invalid'))) {
            throw new TestSetupError(
                `Couldn't click on '${card.internalName}' in card display prompt for ${this.player.name}. Current prompt is:\n${Util.formatBothPlayerPrompts(this.testContext)}`
            );
        }

        this.game.menuButton(this.player.id, card.uuid, currentPrompt.promptUuid, 'menuButton');
        this.game.continue();

        // this.checkUnserializableGameState();
        return card;
    }

    public clickCard(card: Card | string, zone: ZoneFilter[] | WildcardZoneName.Any = WildcardZoneName.Any, side: string = '', expectChange = true) {
        Util.checkNullCard(card);

        if (typeof card === 'string') {
            card = this.findCardByName(card, zone, side);
        }

        if (expectChange && !this.currentActionTargets.includes(card)) {
            throw new TestSetupError(
                `Couldn't click on '${card.internalName}' for ${this.player.name}. The card is not selectable!`
            );
        }

        let beforeClick = null;
        if (expectChange) {
            beforeClick = Util.getPlayerPromptState(this.player);
        }

        this.game.cardClicked(this.player.id, card.uuid);
        this.game.continue();

        if (expectChange) {
            const afterClick = Util.getPlayerPromptState(this.player);
            if (Util.promptStatesEqual(beforeClick, afterClick)) {
                throw new TestSetupError(`Nothing happened when ${this.player.name} clicked ${card.internalName} (prompt and board state did not change). Current prompts:\n${Util.formatBothPlayerPrompts(this.testContext)}`);
            }
        }

        // this.checkUnserializableGameState();
        return card;
    }

    /**
     * Player's action of passing priority
     */
    public passAction() {
        if (!this.canAct) {
            throw new TestSetupError(`${this.name} can't pass, because they don't have priority`);
        }
        this.clickPrompt('Pass');
    }

    /**
     * Triggers the "Quest All" action for the active player, questing with all eligible characters.
     */
    public questAll() {
        this.clickPrompt('Quest All');
    }

    /**
     * Moves all cards other than leader + base to the RemovedFromTheGame zone so they can
     * be moved into their proper starting zones for the test.
     */
    public moveAllNonBaseZonesToRemoved() {
        this.player.getPlayCards().forEach((card) => this.moveCard(card, ZoneName.OutsideTheGame));
        this.player.inkwellZone.cards.forEach((card) => this.moveCard(card, ZoneName.OutsideTheGame));
        this.player.discardZone.cards.forEach((card) => this.moveCard(card, ZoneName.OutsideTheGame));
        this.player.handZone.cards.forEach((card) => this.moveCard(card, ZoneName.OutsideTheGame));
        this.player.deckZone.cards.forEach((card) => this.moveCard(card, ZoneName.OutsideTheGame));

        Util.refreshGameState(this.game);
    }

    /**
     * Moves cards between ZoneName
     * @param {String|DrawCard} card - card to be moved
     * @param {String} targetZone - zone where the card should be moved
     * @param {String | String[]} searchZones - zones where to find the
     * card object, if card parameter is a String
     */
    public moveCard(card: Card | string, targetZone: ZoneName, searchZones = 'any') {
        if (!(card instanceof Card)) {
            throw new Error(`Card ${card} is not a valid card`);
            // const cardName = typeof card === 'string' ? card : card.card;
            // card = this.mixedListToCardList([cardName], searchZones)[0];
        }
        card.moveTo(targetZone === ZoneName.Deck ? DeckZoneDestination.DeckTop : targetZone);
        this.game.continue();
        return card;
    }

    public get inkwell(): Card[] {
        return this.player.inkwell;
    }

    public get opponent() {
        return this.player.opponent;
    }

    public currentPrompt() {
        return this.player.currentPrompt();
    }

    /**
     * Gets all characters cards in play for a player in play
     * @return {BaseCard[]} - List of player's cards currently in play in the ground arena
     */
    public get characterZone() {
        return this.player.filterCardsInPlay((card) => card.zoneName === ZoneName.Character);
    }

    public get locationZone() {
        return this.player.filterCardsInPlay((card) => card.zoneName === ZoneName.Location);
    }

    public get itemZone() {
        return this.player.filterCardsInPlay((card) => card.zoneName === ZoneName.Item);
    }

    public get hand() {
        return this.player.hand;
    }

    public get discard() {
        return this.player.discard;
    }

    public get deck() {
        return this.player.drawDeck;
    }

    public get currentActionTargets(): Card[] {
        return this.player.promptState.selectableCards;
    }

    /**
     * Determines whether a player can initiate actions
     * @return {Boolean} - whether the player can initiate actions or has to wait
     */
    public get canAct() {
        return !this.hasPrompt('Waiting for opponent to take an action or pass');
    }

    /**
     * List of objects describing cards in inkwell area
     * Either as Object:
     * {
     *    card: String,
     *    exerted: Boolean
     *  }
     * or String containing name or id of the card
     * @param {(Object|String)[]} newState - list of cards in play and their states
     */
    public EnumHelpers(newContents = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        // Move cards to the deck
        this.inkwell.forEach((card) => {
            this.moveCard(card, ZoneName.Hand);
        });
        // Move cards to the inkwell zone in reverse order
        // (helps with referring to cards by index)
        newContents.reverse().forEach((inkCard) => {
            const name = typeof inkCard === 'string' ? inkCard : inkCard.card;
            const card = this.findCardByName(name, prevZones);
            this.moveCard(card, ZoneName.Inkwell);
            // TODO or assert that card is ICardWithExertProperty
            (card as ICardWithExertProperty).exerted = typeof inkCard === 'string' ? false : inkCard.exerted;
        });
        Util.refreshGameState(this.game);
    }

    public findCardByName(name, zones: ZoneFilter[] | WildcardZoneName.Any = WildcardZoneName.Any, side: string = '') {
        const cards = this.filterCardsByName(name, zones, side);

        // TODO: Update to throw exception when returning more or less than 1 card. This will require updates to the test suite.git
        if (cards.length === 0) {
            throw new TestSetupError(`Could not find any cards matching name ${name}`);
        }
        return cards[0];
    }

    /**
     * Filters all of a player's cards using the name and zone of a card
     * @param {String | String[]} names - the names of the cards
     * @param {String[] | String} [zones = 'any'] - zones in which to look for. 'provinces' = 'province 1', 'province 2', etc.
     * @param {String?} side - set to 'opponent' to search in opponent's cards
     */
    public filterCardsByName(
        names: string | string[],
        zones: ZoneFilter[] | WildcardZoneName.Any = WildcardZoneName.Any,
        side: string = ''
    ) {
        const cardsNameArray = Array.isArray(names) ? names : [names];

        if (zones !== WildcardZoneName.Any) {
            if (!Array.isArray(zones)) {
                zones = [zones];
            }
        }
        return this.filterCards(
            (card) => cardsNameArray.includes(card.cardData.internal_name) && (zones === 'any' || zones.includes(card.zoneName)),
            side
        );
    }

    /**
     *   Filters cards by given condition
     *   @param {function(card: DrawCard)} condition - card matching function
     *   @param {String} [side] - set to 'opponent' to search in opponent's cards
     *   @returns {any[]}
     */
    public filterCards(condition, side) {
        let player = this.player;
        if (side === 'opponent') {
            player = this.opponent;
        }
        return player.decklist.allCards.map(
            (x) => this.game.getCard(x)
        ).filter(condition);
    }

    /**
     * List of objects describing cards in inkwell zone
     * Either as Object:
     * {
     *    card: String,
     *    exerted: Boolean
     *  }
     * or String containing name or id of the card
     * @param {(Object|String)[]} newState - list of cards in play and their states
     */
    public setInkwellCards(newContents = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        //  Move cards to the deck
        this.inkwell.forEach((card) => {
            this.moveCard(card, ZoneName.Deck);
        });
        // Move cards to the inkwell zone in reverse order
        // (helps with referring to cards by index)
        newContents.reverse().forEach((inkCard) => {
            const name = typeof inkCard === 'string' ? inkCard : inkCard.card;
            const card = this.findCardByName(name, prevZones);
            this.moveCard(card, ZoneName.Inkwell);

            (card as ICardWithExertProperty).exerted = typeof inkCard === 'string' ? false : inkCard.exerted;
        });
        Util.refreshGameState(this.game);
    }

    public setCharacters(newState = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        this.setCharactersInPlay(this.characterZone, newState, prevZones);
    }

    public setLocations(newState = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        this.setLocationsInPlay(this.locationZone, newState, prevZones);
    }

    public setItems(newState = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        this.setItemsInPlay(this.itemZone, newState, prevZones);
    }

    /**
     * List of objects describing characters in play:
     * Either as Object:
     * {
     *    card: String,
     *    exerted: Boolean
     *    shift: CharacterCard[],
     *    damage: Number
     *  }
     * or String containing name or id of the card
     * @param {DrawCard[]} currentUnitsInArena - list of cards currently in the arena
     * @param {(Object|String)[]} newState - list of cards in play and their states
     */
    public setCharactersInPlay(currentUnitsInArena, newState = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        const characterZoneName = ZoneName.Character;
        // First, move all cards in play back to the deck
        currentUnitsInArena.forEach((card) => {
            this.moveCard(card, ZoneName.Deck);
        });
        // Set up each of the cards
        newState.forEach((options) => {
            if (typeof options === 'string') {
                options = {
                    card: options
                };
            }
            if (!options.card) {
                throw new TestSetupError('You must provide a card name');
            }

            const opponentControlled = options.hasOwnProperty('owner') && options.owner !== this.player.name;

            const card = this.findCardByName(options.card, prevZones, opponentControlled ? 'opponent' : null) as ICharacterCard;

            if ((card as ICharacterCard).defaultZone !== characterZoneName) {
                throw new TestSetupError(`Attempting to place ${card.internalName} in invalid arena '${characterZoneName}'`);
            }

            // Move card to play
            this.moveCard(card, characterZoneName);
            const hasVanish = card.hasSomeKeyword(KeywordName.Vanish);
            const hasBoost = card.hasSomeKeyword(KeywordName.Boost);

            if (hasVanish) {
                card.addVanishAbility();
            }

            if (hasBoost) {
                card.addBoostAbility();
            }

            // Set exerted state (false by default)
            if (!!options.exerted) {
                (card as ICardWithExertProperty).exert();
            } else {
                (card as ICardWithExertProperty).ready();
            }

            if (!!options.freshInk) {
                (card as ICardWithFreshInkProperty).makeFreshInk();
            } else {
                (card as ICardWithFreshInkProperty).dry();
            }

            if (options.damage != null) {
                // Reject setups that put a character at or beyond the defeat threshold. This is
                // an illegal game state — a character with damage >= willpower would be defeated
                // by the framework check during the very next resolveGameState. Tests intending
                // to verify "damaged character" effects must use damage < willpower.
                const willpower = (card as ICharacterCard).getWillpower();
                if (options.damage >= willpower) {
                    throw new TestSetupError(
                        `Cannot set ${card.internalName} with damage ${options.damage} >= willpower ${willpower}: this is an illegal game state (character would be defeated). Use a lower damage value or a character with higher willpower.`
                    );
                }
                (card as ICardWithDamageProperty).damage = options.damage;
            }

            if (!!options.shift) {
                for (const shiftCard of options.shift) {
                    const shiftCardObject = this.findCardByName(shiftCard, [ZoneName.Character]);
                    (card as ICharacterCard).shiftTo(shiftCardObject as ICharacterCard);
                }
            }

            if (options.cardsUnder) {
                for (const underCardName of options.cardsUnder) {
                    const underCard = this.findCardByName(
                        typeof underCardName === 'string' ? underCardName : underCardName.card,
                        [ZoneName.OutsideTheGame, ZoneName.Deck]
                    );
                    // Move to deck first if needed — addCardUnder requires card to be in Deck or Discard
                    if (underCard.zoneName !== ZoneName.Deck && underCard.zoneName !== ZoneName.Discard) {
                        this.moveCard(underCard, ZoneName.Deck);
                    }
                    underCard.addCardUnder(card as unknown as ICardWithUnderZoneProperty);
                }
            }
        });

        Util.refreshGameState(this.game);
    }

    /**
     * List of objects describing locations in play:
     * Either as Object:
     * {
     *    card: String,
     *    exerted: Boolean
     *    charactersIn: CharacterCard[],
     *    damage: Number
     *  }
     * or String containing name or id of the card
     * @param {DrawCard[]} currentUnitsInArena - list of cards currently in the arena
     * @param {(Object|String)[]} newState - list of cards in play and their states
     */
    public setLocationsInPlay(currentUnitsInArena, newState = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        const locationZoneName = ZoneName.Location;
        // First, move all cards in play back to the deck
        currentUnitsInArena.forEach((card) => {
            this.moveCard(card, ZoneName.Deck);
        });
        // Set up each of the cards
        newState.forEach((options) => {
            if (typeof options === 'string') {
                options = {
                    card: options
                };
            }
            if (!options.card) {
                throw new TestSetupError('You must provide a card name');
            }

            const opponentControlled = options.hasOwnProperty('owner') && options.owner !== this.player.name;
            const card = this.findCardByName(options.card, prevZones, opponentControlled ? 'opponent' : null) as ILocationCard;

            if ((card as ILocationCard).defaultZone !== locationZoneName) {
                throw new TestSetupError(`Attempting to place ${card.internalName} in invalid arena '${locationZoneName}'`);
            }

            // Move card to play
            this.moveCard(card, locationZoneName);

            const hasBoost = card.hasSomeKeyword(KeywordName.Boost);
            if (hasBoost) {
                card.addBoostAbility();
            }

            (card as ILocationCard).exert();
            if (options.damage != null) {
                (card as ICardWithDamageProperty).damage = options.damage;
            }

            if (!!options.charactersIn) {
                for (const CharacterCard of options.charactersIn) {
                    const CharacterCardObject = this.findCardByName(CharacterCard, [ZoneName.Character]);
                    (CharacterCardObject as ICharacterCard).moveToLocation((card as ILocationCard));
                }
            }

            if (options.cardsUnder) {
                for (const underCardName of options.cardsUnder) {
                    const underCard = this.findCardByName(
                        typeof underCardName === 'string' ? underCardName : underCardName.card,
                        [ZoneName.OutsideTheGame, ZoneName.Deck]
                    );
                    if (underCard.zoneName !== ZoneName.Deck && underCard.zoneName !== ZoneName.Discard) {
                        this.moveCard(underCard, ZoneName.Deck);
                    }
                    underCard.addCardUnder(card as unknown as ICardWithUnderZoneProperty);
                }
            }
        });

        Util.refreshGameState(this.game);
    }

    /**
     * List of objects describing Items in play:
     * Either as Object:
     * {
     *    card: String,
     *    exerted: Boolean
     *  }
     * or String containing name or id of the card
     * @param {DrawCard[]} currentUnitsInArena - list of cards currently in the arena
     * @param {(Object|String)[]} newState - list of cards in play and their states
     */
    public setItemsInPlay(currentUnitsInArena, newState = [], prevZones = [ZoneName.Deck, ZoneName.Hand]) {
        const itemZoneName = ZoneName.Item;
        // First, move all cards in play back to the deck
        currentUnitsInArena.forEach((card) => {
            this.moveCard(card, ZoneName.Deck);
        });
        // Set up each of the cards
        newState.forEach((options) => {
            if (typeof options === 'string') {
                options = {
                    card: options
                };
            }
            if (!options.card) {
                throw new TestSetupError('You must provide a card name');
            }

            const opponentControlled = options.hasOwnProperty('owner') && options.owner !== this.player.name;


            const card = this.findCardByName(options.card, prevZones, opponentControlled ? 'opponent' : null);
            if ((card as IItemCard).defaultZone !== itemZoneName) {
                throw new TestSetupError(`Attempting to place ${card.internalName} in invalid arena '${itemZoneName}'`);
            }

            // Move card to play
            this.moveCard(card, itemZoneName);

            // Set exerted state (false by default)
            if (!!options.exerted) {
                (card as ICardWithExertProperty).exert();
            } else {
                (card as ICardWithExertProperty).ready();
            }
        });

        Util.refreshGameState(this.game);
    }

    /**
     * Sets the player's hand to contain the specified cards. Moves cards between
     * hand and conflict deck
     * @param {String|DrawCard[]} [newContents] - a list of card names or objects
     */
    public setHand(newContents = [], prevZones = [ZoneName.Deck]) {
        this.hand.forEach((card) => this.moveCard(card, ZoneName.Deck));

        newContents.forEach((nameOrCard) => {
            const card = typeof nameOrCard === 'string' ? this.findCardByName(nameOrCard, prevZones) : nameOrCard;
            this.moveCard(card, ZoneName.Hand);
        });
    }


    /**
     * Sets the contents of the conflict discard pile
     * @param {String[]} newContents - list of names of cards to be put in conflict discard
     */
    public setDiscard(newContents = [], prevZones = [ZoneName.Deck]) {
        //  Move cards to the deck
        this.discard.forEach((card) => this.moveCard(card, ZoneName.Deck));
        // Move cards to the discard in reverse order
        // (helps with referring to cards by index)
        newContents.reverse().forEach((name) => {
            const card = typeof name === 'string' ? this.findCardByName(name, prevZones) : name;
            this.moveCard(card, ZoneName.Discard);
        });
    }

    public setDeck(newContents = [], prevZones = [WildcardZoneName.Any]) {
        this.player.deckZone.cards.forEach(
            (card) => this.moveCard(card, ZoneName.OutsideTheGame)
        );
        newContents.reverse().forEach((nameOrCard) => {
            const card = typeof nameOrCard === 'string' ? this.findCardByName(nameOrCard, prevZones) : nameOrCard;
            this.moveCard(card, ZoneName.Deck);
        });
    }
}
