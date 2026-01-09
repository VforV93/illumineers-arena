const EventEmitter = require('events');
const seedrandom = require('seedrandom');

const { Player } = require('./Player.js');
const Contract = require('./utils/Contract.js');
const { AbilityContext } = require('./ability/AbilityContext.js');
const { EventWindow, TriggerHandlingMode } = require('./event/EventWindow.js');
const { GameStateManager } = require('./GameStateManager.js');
const { OngoingEffectEngine } = require('./ongoingEffect/OngoingEffectEngine.js');
const { CharacterPropertiesCard } = require('./card/propertyMixins/CharacterProperties.js');
const { GamePipeline } = require('./GamePipeline.js');
const { Card } = require('./card/Card.js');
const { AlertType, EventName, GameEndReason } = require('./Constants.js');
const { Spectator } = require('../../Spectator.js');
const { GameChat } = require('./chat/GameChat.js');
const GameOverPrompt = require('./gameSteps/prompts/GameOverPrompt.js');
const GameSystems = require('../gameSystems/GameSystemLibrary.js');
const { GameEvent } = require('./event/GameEvent.js');
const { StateWatcherRegistrar } = require('./stateWatcher/StateWatcherRegistrar.js');
const { SimpleStep } = require('./gameSteps/SimpleStep.js');
const { SetupPhase } = require('./gameSteps/phases/SetupPhase.js');
const { ZoneName, WildcardZoneName, PhaseName } = require('./Constants.js');
const { AbilityResolver } = require('./gameSteps/AbilityResolver');

const { ActionPhase } = require('./gameSteps/phases/ActionPhase.js');
const HandlerMenuPrompt = require('./gameSteps/prompts/HandlerMenuPrompt.js');
const HandlerMenuMultipleSelectionPrompt = require('./gameSteps/prompts/HandlerMenuMultipleSelectionPrompt.js');
const { GameObjectBase } = require('./GameObjectBase.js');
const Helpers = require('./utils/Helpers.js');
const { ActionWindow } = require('./gameSteps/ActionWindow.js');
const { RegroupPhase } = require('./gameSteps/phases/RegroupPhase');
const { PlayZone } = require('./zone/PlayZone.js');
const { SetPhase } = require('./gameSteps/phases/SetPhase.js');
const { SelectCardPrompt } = require('./gameSteps/prompts/SelectCardPrompt.js');
const { CharacterZone } = require('./zone/CharacterZone.js');
const { LocationZone } = require('./zone/LocationZone.js');
const { ItemZone } = require('./zone/ItemZone.js');
const { DrawPhase } = require('./gameSteps/phases/DrawPhase.js');
const { DistributeAmongTargetsPrompt } = require('./gameSteps/prompts/DistributeAmongTargetsPrompt.js');
const { DisplayCardsForSelectionPrompt } = require('./gameSteps/prompts/DisplayCardsForSelectionPrompt.js');
const { validateGameConfiguration, validateGameOptions } = require('./GameInterfaces.js');
const { DisplayCardsBasicPrompt } = require('./gameSteps/prompts/DisplayCardsBasicPrompt.js');
const MenuPrompt = require('./gameSteps/prompts/MenuPrompt.js');


class Game extends EventEmitter {
    #debug;
    #experimental;

    /** @returns { Player | null } */
    get actionPhaseActivePlayer() {
        return this.gameObjectManager.get(this.state.actionPhaseActivePlayer);
    }

    /**
     * @argument {Player | null} value
     */
    set actionPhaseActivePlayer(value) {
        this.state.actionPhaseActivePlayer = value?.getRef();
    }


    get roundNumber() {
        return this.state.roundNumber;
    }

    set roundNumber(value) {
        Contract.assertNonNegative(value, 'Round number must be non-negative: ' + value);
        this.state.roundNumber = value;
    }

    get allCards() {
        return this.state.allCards.map((x) => this.getCard(x));
    }

    /** @returns { Player | null } */
    get initialFirstPlayer() {
        return this.gameObjectManager.get(this.state.initialFirstPlayer);
    }

    /**
     * @argument {Player | null} value
     */
    set initialFirstPlayer(value) {
        this.state.initialFirstPlayer = value?.getRef();
    }

    get isDebugPipeline() {
        return this.#debug.pipeline;
    }

    get isUndoEnabled() {
        return this.#experimental.undo;
    }

    // TODO is this never used?
    get actionNumber() {
        return this.state.actionNumber;
    }

    set actionNumber(value) {
        Contract.assertNonNegative(value, 'Action number must be non-negative: ' + value);
        this.state.actionNumber = value;
    }

    get winnerNames() {
        return this.state.winnerNames;
    }

    /**
     * @param {import('./GameInterfaces.js').GameConfiguration} details
     * @param {import('./GameInterfaces.js').GameOptions} options
     */
    constructor(details, options) {
        super();

        Contract.assertNotNullLike(details);
        validateGameConfiguration(details);
        Contract.assertNotNullLike(options);
        validateGameOptions(options);

        this.ongoingEffectEngine = new OngoingEffectEngine(this);

        this.gameChat = new GameChat(details.pushUpdate);

        this.pipeline = new GamePipeline();
        this.id = details.id;

        this.owner = details.owner;

        this.started = false;
        this.statsUpdated = false;

        this.playersAndSpectators = {};

        this.gameObjectManager = new GameStateManager(this);

        this.userTimeoutDisconnect = details.userTimeoutDisconnect;

        // Debug flags, intended only for manual testing, and should always be false. Use the debug methods to temporarily flag these on.
        this.#debug = { pipeline: false };
        this.#experimental = { undo: false };

        /** @type { ActionWindow | null } */
        this.currentActionWindow = null;


        this.manualMode = false;
        this.gameMode = details.gameMode;

        /** @type { EventWindow } */
        this.currentEventWindow = null;
        this.currentAttack = null;
        this.currentPhase = null;
        this.currentOpenPrompt = null;
        this.buildSafeTimeoutHandler = details.buildSafeTimeout;

        /** @type { import('./GameStateManager.js').IGameState } */
        this.state = {
            initialFirstPlayer: null,  // TODO: rename this to decide first player
            actionPhaseActivePlayer: null,
            roundNumber: 1,
            allCards: [],
            actionNumber: -1,
            winnerNames: []
        };

        this.stateWatcherRegistrar = new StateWatcherRegistrar(this);
        this.movedCards = [];
        this.randomGenerator = seedrandom();
        this.cardDataGetter = details.cardDataGetter;

        /** @type {import('../Interfaces').IClientUIProperties} */
        this.clientUIProperties = {};

        this.registerGlobalRulesListeners();

        details.players.forEach((player) => {
            this.playersAndSpectators[player.id] = new Player(
                player.id,
                player,
                this,
                details.useActionTimer ?? false
            );
        });

        details.spectators?.forEach((spectator) => {
            this.playersAndSpectators[spectator.id] = new Spectator(spectator.id, spectator);
        });


        /** type {AbilityResolver | null} */  // TODO: fix this
        this.currentAbilityResolver = null;

        this.characterZone = new CharacterZone(this);
        this.locationZone = new LocationZone(this);
        this.itemZone = new ItemZone(this);
        this.playZone = new PlayZone(this, this.characterZone, this.locationZone, this.itemZone);

        // details.spectators?.forEach((spectator) => {
        //     this.playersAndSpectators[spectator.id] = new Spectator(spectator.id, spectator);
        // });


        this.router = options.router;
    }

    /**
     * Adds a message to the in-game chat e.g 'Robin draws 1 card'
     * @param {String} message to display (can include {i} references to args)
     * @param {Array} args to match the references in @string
     */
    addMessage() {
        // @ts-expect-error
        this.gameChat.addMessage(...arguments);
        // console.log(...arguments);
    }

    /**
         * Checks if a player is a spectator
         * param {Player | Spectator} player  TODO: fix this
         * @returns {player is Spectator}
         */
    isSpectator(player) {
        return player.constructor === Spectator;
    }

    /**
     * Build a timeout that will log an error on failure and not crash the server process
     * @param {() => void} callback function to call when timeout hits
     * @param {number} delayMs
     * @param {string} errorMessage message to log on error (error details will be added automatically)
     * @returns {NodeJS.Timeout} reference to timeout object
     */
    buildSafeTimeout(callback, delayMs, errorMessage) {
        return this.buildSafeTimeoutHandler(callback, delayMs, errorMessage);
    }

    get messages() {
        return this.gameChat.messages;
    }

    /**
     * returns last 30 gameChat log messages excluding player chat messages.
     */
    getLogMessages() {
        const filteredMessages = this.gameChat.messages.filter((messageEntry) => {
            const message = messageEntry.message;

            // Check if it's an alert message (these should be included)
            if (typeof message === 'object' && message !== null && 'alert' in message) {
                return true;
            }

            // We need this long check since the first element of message[0] can be String | String[] | object with type | []
            if (Array.isArray(message) && message.length > 0) {
                const firstElement = message[0];
                if (typeof firstElement === 'object' && firstElement && 'type' in firstElement && 'type' in firstElement && firstElement['type'] === 'playerChat') {
                    return false;
                }
            }
            return true;
        });
        return filteredMessages.slice(-30);
    }

    /**
     * Checks if a player is a player
     * param {Player | Spectator} player  TODO: fix this
     * @returns {player is Player}
     */
    isPlayer(player) {
        return !this.isSpectator(player);
    }

    /**
     * Checks whether a player/spectator is still in the game
     * @param {String} playerName
     * @returns {Boolean}
     */
    hasPlayerNotInactive(playerName) {
        const player = this.playersAndSpectators[playerName];
        if (!player) {
            return false;
        }

        return !this.isPlayer(player) || !player.left;
    }

    /**
     * Reports error from the game engine back to the router
     * @param {Error} e
     */
    reportError(e, severeGameMessage = false) {
        this.router.handleError(this, e, severeGameMessage);
    }

    /**
     * Adds a message to in-game chat with a graphical icon
     * @param {AlertType} type
     * @param {String} message to display (can include {i} references to args)
     * @param {Array} args to match the references in @string
     */
    addAlert(type, message, ...args) {
        this.gameChat.addAlert(type, message, ...args);
    }

    getActivePlayer() {
        return this.currentPhase === PhaseName.Action ? this.actionPhaseActivePlayer : this.initialFirstPlayer;
    }

    /**
     * Get all players (not spectators) in the game
     * @returns {Player[]}
     */
    getPlayers() {
        return Object.values(this.playersAndSpectators).filter((player) => this.isPlayer(player));
    }

    /**
     * @param {string} playerId
     * @returns {Player}
     */
    getPlayerById(playerId) {
        Contract.assertHasProperty(this.playersAndSpectators, playerId);

        let player = this.playersAndSpectators[playerId];
        Contract.assertNotNullLike(player, `Player with id ${playerId} not found`);
        Contract.assertTrue(this.isPlayer(player), `Player ${player.name} is a spectator`);

        return player;
    }

    /**
     * Gets a player other than the one passed (usually their opponent)
     * @param {Player} player
     * @returns {Player}
     */
    getOtherPlayer(player) {
        var otherPlayer = this.getPlayers().find((p) => {
            return p.name !== player.name;
        });

        return otherPlayer;
    }

    /**
     * Adds a step to the pipeline queue
     * @template {import('./gameSteps/IStep.js').IStep} TStep
     * @param {TStep} step
     * @returns {TStep}
     */
    queueStep(step) {
        this.pipeline.queueStep(step);
        return step;
    }

    /**
     * Creates an EventWindow which will open windows for each kind of triggered
     * ability which can respond any passed events, and execute their handlers.
     * @param events
     * @param {TriggerHandlingMode} triggerHandlingMode
     * @returns {EventWindow}
     */
    openEventWindow(events, triggerHandlingMode = TriggerHandlingMode.PassesTriggersToParentWindow) {
        if (!Array.isArray(events)) {
            events = [events];
        }
        return this.queueStep(new EventWindow(this, events, triggerHandlingMode));
    }

    /**
    * Creates a "sub-window" for events which will have priority resolution and
    * be resolved immediately after the currently resolving set of events, preceding
    * the next steps of any ability being resolved.
    *
    * Typically used for defeat events.
    */
    addSubwindowEvents(events) {
        this.currentEventWindow.addSubwindowEvents(events);
    }

    /**
     * Returns all cards which matching the passed predicated function from either players arenas
     * @param {(card: Card) => boolean} predicate - card => Boolean
     * @returns {Array} Array of DrawCard objects
     */
    findAnyCardsInPlay(predicate = () => true) {
        return this.playZone.getCards({ condition: predicate });
    }

    /** @param {Player} player */
    onActionTimerExpired(player) {
        player.opponent.actionTimer.stop();

        this.userTimeoutDisconnect(player.id);
        this.addAlert(AlertType.Danger, '{0} has been removed due to inactivity.', player);
        return null;
    }

    /**
     * This function is called from the client whenever a card is clicked
     * @param {String} sourcePlayerId - id of the clicking player
     * @param {String} cardId - uuid of the card clicked
     */
    cardClicked(sourcePlayerId, cardId) {
        var player = this.getPlayerById(sourcePlayerId);

        if (!player) {
            return;
        }

        var card = this.findAnyCardInAnyList(cardId);

        if (!card) {
            return;
        }

        // Check to see if the current step in the pipeline is waiting for input
        this.pipeline.handleCardClicked(player, card);
    }

    /**
     * Checks if the game has a winner, a player has reached 20 lore or a tie game
     */
    checkWinCondition() {
        const winningPlayer = this.getPlayers().filter((player) => player.lore >= 20);
        if (winningPlayer.length === 1) {
            this.endGame(winningPlayer[0], GameEndReason.GameRules);
        } else if (winningPlayer.length === 2) { // tie game - both players win
            this.endGame(this.getActivePlayer(), GameEndReason.GameRules);
        }
    }

    /**
     * Display message declaring victory for one player, and record stats for
     * the game
     * @param {Player | Player[]} winnerPlayers
     * @param {GameEndReason} reasonCode
     */
    endGame(winnerPlayers, reasonCode) {
        this.gameEndReason = reasonCode;

        if (this.state.winnerNames.length > 0) {
            // A winner has already been determined. This means the players have chosen to continue playing after game end. Do not trigger the game end again.
            return;
        }

        for (const player of this.getPlayers()) {
            player.actionTimer.stop();
        }

        /**
         * TODO we currently set the winner here as to send the winner via gameState.
         * TODO this will likely change when we decide on how the popup will look like separately
         * TODO from the preference popup
         */
        const winners = Helpers.asArray(winnerPlayers);
        if (winners.length > 1) {
            winners.forEach((w) => this.state.winnerNames.push(w.name));
            this.addMessage('The game ends in a draw');
        } else {
            this.state.winnerNames.push(winners[0].name);
            this.addMessage('{0} has won the game', winnerPlayers);
        }
        this.finishedAt = new Date();
        // this.router.gameWon(this, reason, winner);
        // TODO Tests failed since this.router doesn't exist for them we use an if statement to unblock.
        // TODO maybe later on we could have a check here if the environment test?
        if (typeof this.router.sendGameState === 'function') {
            this.router.sendGameState(this); // call the function if it exists
        } else {
            this.queueStep(new GameOverPrompt(this));
        }
    }

    selectDeck(playerId, deck) {
        let player = this.getPlayerById(playerId);
        if (player) {
            player.selectDeck(deck);
        }
    }

    /**
     * Called when a player clicks Shuffle Deck on the conflict deck menu in
     * the client
     * @param {String} playerId
     * @param {AbilityContext} context
     */
    shuffleDeck(playerId, context = null) {
        let player = this.getPlayerById(playerId);
        if (player) {
            player.shuffleDeck(context);
        }
    }

    /**
     * Prompts a player with a multiple choice menu
     * @param {Player} player
     * @param {Object} properties - see handlermenuprompt.js
     */
    promptWithHandlerMenu(player, properties) {
        Contract.assertNotNullLike(player);

        if (properties.multiSelect) {
            this.queueStep(new HandlerMenuMultipleSelectionPrompt(this, player, properties));
        } else {
            this.queueStep(new HandlerMenuPrompt(this, player, properties));
        }
    }

    /**
     *  @param {Player} player
     *  param {import('./gameSteps/PromptInterfaces.js').IDisplayCardsBasicPromptProperties} properties
     */
    promptDisplayCardsBasic(player, properties) {
        Contract.assertNotNullLike(player);
        this.queueStep(new DisplayCardsBasicPrompt(this, player, properties));
    }

    /**
     * Prompts a player with a menu for selecting a string from a list of options
     * @param {Player} player
     * param {import('./gameSteps/prompts/DropdownListPrompt.js').IDropdownListPromptProperties} properties
     */
    promptWithDropdownListMenu(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(null);  // new DropdownListPrompt(this, player, properties)  TODO: put this back once DropdownListPrompt is implemented
    }

    /**
     * Prompts a player to click a card
     * @param {Player} player
     * @param {import('./gameSteps/PromptInterfaces.js').ISelectCardPromptProperties} properties - see selectcardprompt.js
     */
    promptForSelect(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new SelectCardPrompt(this, player, properties));
    }

    /**
     * Prompt for distributing healing or damage among target cards.
     * Response data must be returned via {@link Game.statefulPromptResults}.
     *
     * param {import('./gameSteps/PromptInterfaces.js').IDistributeAmongTargetsPromptProperties} properties
     */
    promptDistributeAmongTargets(player, properties) {
        Contract.assertNotNullLike(player);
        this.queueStep(new DistributeAmongTargetsPrompt(this, player, properties));
    }

    /**
     * This function is called by the client whenever a player clicks a button
     * in a prompt
     * @param {String} playerId
     * @param {String} arg - arg property of the button clicked
     * @param {String} uuid - unique identifier of the prompt clicked
     * @param {String} method - method property of the button clicked
     * @returns {Boolean} this indicates to the server whether the received input is legal or not
     */
    menuButton(playerId, arg, uuid, method) {
        var player = this.getPlayerById(playerId);

        // check to see if the current step in the pipeline is waiting for input
        return this.pipeline.handleMenuCommand(player, arg, uuid, method);
    }

    /**
     * This function is called by the client whenever a player clicks a "per card" button
     * in a prompt (e.g. Inferno Four prompt). See {@link DisplayCardsWithButtonsPrompt}.
     * @param {String} playerId
     * @param {String} arg - arg property of the button clicked
     * @param {String} uuid - unique identifier of the prompt clicked
     * @param {String} method - method property of the button clicked
     * @returns {Boolean} this indicates to the server whether the received input is legal or not
     */
    perCardMenuButton(playerId, arg, cardUuid, uuid, method) {
        var player = this.getPlayerById(playerId);

        // check to see if the current step in the pipeline is waiting for input
        return this.pipeline.handlePerCardMenuCommand(player, arg, cardUuid, uuid, method);
    }

    /**
     * Gets the results of a "stateful" prompt from the frontend. This is for more
     * involved prompts such as distributing damage / healing that require the frontend
     * to gather some state and send back, instead of just individual clicks.
     * @param {import('./gameSteps/PromptInterfaces.js').IStatefulPromptResults} result
     * @param {String} uuid - unique identifier of the prompt clicked
     */
    statefulPromptResults(playerId, result, uuid) {
        var player = this.getPlayerById(playerId);

        // check to see if the current step in the pipeline is waiting for input
        return this.pipeline.handleStatefulPromptResults(player, result, uuid);
    }

    /**
     * This function is called by the client when a player clicks an action window
     * toggle in the settings menu
     * @param {String} playerId
     * @param {String} windowName - the name of the action window being toggled
     * @param {Boolean} toggle - the new setting of the toggle
     */
    togglePromptedActionWindow(playerId, windowName, toggle) {
        var player = this.getPlayerById(playerId);
        if (!player) {
            return;
        }

        player.promptedActionWindows[windowName] = toggle;
    }

    /**
     * This function is called by the client when a player clicks an option setting
     * toggle in the settings menu
     * @param {String} playerId
     * @param {String} settingName - the name of the setting being toggled
     * @param {Boolean} toggle - the new setting of the toggle
     */
    toggleOptionSetting(playerId, settingName, toggle) {
        var player = this.getPlayerById(playerId);
        if (!player) {
            return;
        }

        player.optionSettings[settingName] = toggle;
    }

    toggleManualMode(playerName) {
        // this.chatCommands.manual(playerName);
    }

    /*
     * Sets up Player objects, creates allCards, starts the game pipeline
     */
    async initialiseAsync() {
        await Promise.all(this.getPlayers().map((player) => player.initialiseAsync()));

        this.state.allCards = this.getPlayers().reduce(
            (cards, player) => {
                return cards.concat(player.decklist.allCards);
            },
            []
        );

        // Initialize action timers for both players
        // Start and then pause them so they're ready to be resumed by prompts
        for (const player of this.getPlayers()) {
            player.actionTimer.start();
            player.actionTimer.pause();
        }

        this.resolveGameState(true);
        this.pipeline.initialise([new SetupPhase(this), new SimpleStep(this, () => this.beginRound(), 'beginRound')]);

        this.playStarted = true;
        this.startedAt = new Date();

        this.continue();
    }

    /*
     * Adds each of the game's main phases to the pipeline
     * @returns {undefined}
     */
    beginRound() {
        let isFirstRound = false;
        if (this.actionPhaseActivePlayer == null) {
            isFirstRound = true;
            this.actionPhaseActivePlayer = this.initialFirstPlayer;
        }

        this.queueSimpleStep(() => {
            this.actionPhaseActivePlayer.passedActionPhase = false;
        }, 'resetPassedActionPhase');

        this.createEventAndOpenWindow(EventName.OnBeginRound, null, {}, TriggerHandlingMode.ResolvesTriggers);
        this.queueSimpleStep(() => {
            if (this.actionPhaseActivePlayer === this.initialFirstPlayer) {
                this.roundNumber++;
            }
        }, 'incrementRoundNumber');
        if (!isFirstRound) {
            this.queueStep(new RegroupPhase(this));
            this.queueStep(new SetPhase(this));
            this.queueStep(new DrawPhase(this));
        }
        this.queueStep(new ActionPhase(this, () => this.getNextActionNumber() /* , this.snapshotManager */)); // TODO

        this.queueSimpleStep(() => this.roundEnded(), 'roundEnded');
        if (this.actionPhaseActivePlayer != null) {
            this.queueSimpleStep(() => {
                this.rotateActivePlayer();
            }, 'rotatePlayerAtRoundStart');
        }
        // Remove the recursive call that was causing infinite loop
        this.queueSimpleStep(() => this.beginRound(), 'beginRound');
    }

    roundEnded() {
        this.createEventAndOpenWindow(EventName.OnRoundEnded, null, {}, TriggerHandlingMode.ResolvesTriggers);

        // // at end of round, any tokens (except the Force tokens) in outsideTheGameZone are removed completely  TODO???
        // for (const player of this.getPlayers()) {
        //     for (const token of player.outsideTheGameZone.cards.filter((card) => card.isToken() && !card.isForceToken())) {
        //         this.removeTokenFromPlay(token);
        //     }
        // }
    }

    getNextActionNumber() {
        this.actionNumber++;
        return this.actionNumber;
    }

    /**
     * Creates a step which calls a handler function
     * @param {() => void} handler - () => void
     * @param {string} stepName
     */
    queueSimpleStep(handler, stepName) {
        this.pipeline.queueStep(new SimpleStep(this, handler, stepName));
    }


    /**
     * Resolves a card ability
     * @param {AbilityContext} context - see AbilityContext.js
     * @param {string[]} [ignoredRequirements=[]]
     * @returns {AbilityResolver}
     */
    resolveAbility(context, ignoredRequirements = []) {
        let resolver = new AbilityResolver(this, context, false, null, null, ignoredRequirements);
        this.queueStep(resolver);
        return resolver;
    }

    /**
     * Creates a game GameEvent, and opens a window for it.
     * @param {String} eventName
     * @param {AbilityContext} context - context for this event. Uses getFrameworkContext() to populate if null
     * @param {Object} params - parameters for this event
     * @param {TriggerHandlingMode} triggerHandlingMode - whether the EventWindow should make its own TriggeredAbilityWindow to resolve
     * after its events and any nested events
     * @param {(event: GameEvent) => void} handler - (GameEvent + params) => undefined
     * returns {GameEvent} - this allows the caller to track GameEvent.resolved and
     * tell whether or not the handler resolved successfully
     */
    createEventAndOpenWindow(eventName, context = null, params = {}, triggerHandlingMode = TriggerHandlingMode.PassesTriggersToParentWindow, handler = () => undefined) {
        let event = new GameEvent(eventName, context ?? this.getFrameworkContext(), params, handler);
        this.openEventWindow([event], triggerHandlingMode);
        return event;
    }

    /**
     * Directly emits an event to all listeners (does NOT open an event window)
     * @param {String} eventName
     * @param {AbilityContext} context - Uses getFrameworkContext() to populate if null
     * @param {Object} params - parameters for this event
     */
    emitEvent(eventName, context = null, params = {}) {
        let event = new GameEvent(eventName, context ?? this.getFrameworkContext(), params);
        this.emit(event.name, event);
    }

    /**
     * @param {Player} player
     * @returns {AbilityContext}
     */
    getFrameworkContext(player = null) {
        return new AbilityContext({ game: this, player: player });
    }

    resolveGameState(hasChanged = false, events = []) {
        // first go through and enable / disabled abilities for cards that have been moved in or out of the arena
        for (const movedCard of this.movedCards) {
            movedCard.resolveAbilitiesForNewZone();
        }
        this.movedCards = [];

        if (events.length > 0) {
            // check for any delayed effects which need to fire
            this.ongoingEffectEngine.checkDelayedEffects(events);
        }

        // check for a game state change (recalculating attack stats if necessary)
        if (
            // (!this.currentAttack && this.ongoingEffectEngine.resolveEffects(hasChanged)) ||
            this.ongoingEffectEngine.resolveEffects(hasChanged) || hasChanged
        ) {
            this.checkWinCondition();
            // if the state has changed, check for:

            // - any defeated units
            this.findAnyCardsInPlay((card) => card.isCharacter()).forEach((card) => card.checkDefeatedByOngoingEffect());
        }
    }

    continue() {
        this.pipeline.continue(this);
    }

    /**
     * Registers that a card has been moved to a different zone and therefore requires updating in the
     * next call to resolveGameState
     * @param {Card} card
     */
    registerMovedCard(card) {
        this.movedCards.push(card);
    }

    /**
     * @template {GameObjectBase} T
     * @param {import('./GameObjectBase.js').GameObjectRef<T>} gameRef
     * @returns {T | null}
     */
    getCard(gameRef) {
        return this.gameObjectManager.get(gameRef);
    }

    /**
 * @template {GameObjectBase} T
 * @param {import('./GameObjectBase.js').GameObjectRef<T>} gameRef
 * @returns {T | null}
 */
    getFromRef(gameRef) {
        return this.gameObjectManager.get(gameRef);
    }

    // /*
    //  * This information is sent to the client
    //  */
    getState(notInactivePlayerId) {
        let activePlayer = this.playersAndSpectators[notInactivePlayerId];  // || new AnonymousSpectator();
        let playerState = {};
        if (this.started) {
            for (const player of this.getPlayers()) {
                playerState[player.id] = player.getStateSummary(activePlayer);
            }

            const gameState = {
                playerUpdate: activePlayer.name,
                id: this.id,
                manualMode: this.manualMode,
                owner: this.owner,
                players: playerState,
                phase: this.currentPhase,
                messages: this.gameChat.messages,
                clientUIProperties: this.clientUIProperties,
                spectators: null,
                // this.getSpectators().map((spectator) => {
                //     return {
                //         id: spectator.id,
                //         name: spectator.name
                //     };
                // }),
                started: this.started,
                gameMode: this.gameMode,
                winners: this.winnerNames,
            };

            // // clean out any properies that are null or undefined to reduce the message size
            Helpers.deleteEmptyPropertiesRecursiveInPlace(gameState);

            return gameState;
        }
        return {};
    }

    join(socketId, user) {
        if (this.started || this.getPlayers().length === 2) {
            return false;
        }

        this.playersAndSpectators[user.username] = new Player(socketId, user, this);

        return true;
    }

    // --- AUTO-GENERATED STUBS FOR MISSING METHODS ---

    /**
     * Get all players currently shifted cards
     * @param {Player} player
     * @returns {Array}
     */
    getAllShiftedCards(player) {
        return this.findAnyCardsInPlay((card) => card.isCharacter() && card.owner === player)
            .flatMap((card) => (card.shiftZone.cards));
    }

    /**
     * Returns the Player object (not spectator) for a name
     * @param {String} playerName
     * @returns {Player}
     */
    getPlayerByName(playerName) {
        const player = this.getPlayers().find((player) => player.name === playerName);
        if (player) {
            return player;
        }

        throw new Error(`Player with name ${playerName} not found`);
    }

    getPlayersInInitiativeOrder() {
        throw new Error('getPlayersInInitiativeOrder: not implemented');
    }

    getPlayersAndSpectators() {
        throw new Error('getPlayersAndSpectators: not implemented');
    }

    getSpectators() {
        throw new Error('getSpectators: not implemented');
    }

    registerGlobalRulesListeners() {
        CharacterPropertiesCard.registerRulesListeners(this);
    }

    /**
     * Handles end of action phase priority pass. Player rotation now happens at the beginning of the next round.
     */
    rotateActivePlayer() {
        this.createEventAndOpenWindow(
            EventName.OnPassActionPhasePriority,
            null,
            { player: this.actionPhaseActivePlayer, actionWindow: this },
            TriggerHandlingMode.ResolvesTriggers,
            () => {
                // Hide inked cards for the player who just passed their turn
                this.actionPhaseActivePlayer.inkwellZone.hideInkedThisTurnCards();
                // Rotate active player
                this.actionPhaseActivePlayer = this.actionPhaseActivePlayer.opponent;

                // Prepare timers for the opponent (who will become active at round start)
                this.actionPhaseActivePlayer.opponent.actionTimer.start();
                this.actionPhaseActivePlayer.opponent.actionTimer.pause();
            }
        );
    }

    setRandomSeed(seed) {
        throw new Error('setRandomSeed: not implemented');
    }

    findAnyCardInPlayByUuid(cardId) {
        throw new Error('findAnyCardInPlayByUuid: not implemented');
    }

    /**
     * Returns the card with matching uuid from anywhere in the game
     * @param {String} cardId
     * @returns BaseCard
     */
    findAnyCardInAnyList(cardId) {
        return this.allCards.find((card) => card.uuid === cardId);
    }

    findAnyCardsInAnyList(predicate) {
        throw new Error('findAnyCardsInAnyList: not implemented');
    }

    isTraitInPlay(trait) {
        throw new Error('isTraitInPlay: not implemented');
    }

    //  TODO: do not use this, ise getPlayCards
    getArenaCards(filter) {  // getPlayCards?
        throw new Error('getArenaCards: not implemented');
    }

    getArenaUnits(filter) {  // getPlayCharacters?
        throw new Error('getArenaUnits: not implemented');
    }

    // add getPlayLocations and getPlayItems??

    getArenaUpgrades(filter) {
        throw new Error('getArenaUpgrades: not implemented');
    }

    // TODO: do not use this, use hasSomePlayCard
    hasSomeArenaCard(filter) {
        throw new Error('hasSomeArenaCard: not implemented');
    }

    hasSomePlayCard(filter) {
        return this.playZone.hasSomeCard(filter);
    }

    hasSomeArenaUnit(filter) {
        throw new Error('hasSomeArenaUnit: not implemented');
    }

    // TODO: No need of this, just get the playzone
    getArena(arenaName) {
        throw new Error('getArena: not implemented');
    }

    get actions() {
        return GameSystems;
    }

    restartAllActionTimers() {
        throw new Error('restartAllActionTimers: not implemented');
    }

    onPlayerAction(playerId) {
        const player = this.getPlayerById(playerId);

        player.incrementActionId();
    }


    changeStat(playerId, stat, value) {
        throw new Error('changeStat: not implemented');
    }

    /**
     * This function is called by the client every time a player enters a chat message
     * @param {String} playerId
     * @param {String} message
     */
    chat(playerId, message) {
        var player = this.getPlayerById(playerId);
        var args = message.split(' ');

        if (!player) {
            return;
        }

        // if (!this.isSpectator(player)) {
        //     if (this.chatCommands.executeCommand(player, args[0], args)) {
        //         this.resolveGameState(true);
        //         return;
        //     }

        //     let card = _.find(this.shortCardData, (c) => {
        //         return c.name.toLowerCase() === message.toLowerCase() || c.id.toLowerCase() === message.toLowerCase();
        //     });

        //     if (card) {
        //         this.gameChat.addChatMessage(player, { message: this.gameChat.formatMessage('{0}', [card]) });

        //         return;
        //     }
        // }

        if (!this.isSpectator(player)) {
            this.gameChat.addChatMessage(player, message);
        }
    }

    /**
     * This is called by the client when a player clicks 'Concede'
     * @param {String} playerId
     */
    concede(playerId) {
        var player = this.getPlayerById(playerId);

        if (!player) {
            return;
        }

        this.addMessage('{0} concedes the game', player);

        var otherPlayer = this.getOtherPlayer(player);

        if (otherPlayer) {
            this.endGame(otherPlayer, GameEndReason.Concede);
        }
    }

    promptWithMenu(player, contextObj, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new MenuPrompt(this, player, contextObj, properties));
    }

    promptDisplayCardsWithButtons(player, properties) {
        throw new Error('promptDisplayCardsWithButtons: not implemented');
    }

    promptDisplayCardsForSelection(player, properties) {
        Contract.assertNotNullLike(player);

        this.queueStep(new DisplayCardsForSelectionPrompt(this, player, properties));
    }

    watch(socketId, user) {
        throw new Error('watch: not implemented');
    }

    leave(playerName) {
        throw new Error('leave: not implemented');
    }

    disconnect(playerName) {
        throw new Error('disconnect: not implemented');
    }

    failedConnect(playerName) {
        throw new Error('failedConnect: not implemented');
    }

    reconnect(socket, playerName) {
        throw new Error('reconnect: not implemented');
    }

    removeCostAdjusterFromAll(costAdjuster) {
        throw new Error('removeCostAdjusterFromAll: not implemented');
    }

    checkUniqueRule() {
        throw new Error('checkUniqueRule: not implemented');
    }

    takeSnapshot() {
        throw new Error('takeSnapshot: not implemented');
    }

    rollbackToSnapshot(snapshotId) {
        throw new Error('rollbackToSnapshot: not implemented');
    }

    debug(settings, fcn) {
        throw new Error('debug: not implemented');
    }

    debugPipeline(fcn) {
        throw new Error('debugPipeline: not implemented');
    }

    enableUndo(fcn) {
        throw new Error('enableUndo: not implemented');
    }

    captureGameState(reportingPlayer) {
        throw new Error('captureGameState: not implemented');
    }

    filterCardFromList(removeCard, list) {
        throw new Error('filterCardFromList: not implemented');
    }

    initialiseTokens(tokenCardsData) {
        throw new Error('initialiseTokens: not implemented');
    }

    checkTokenDataProvided(tokenTypeNames, tokenCardsData) {
        throw new Error('checkTokenDataProvided: not implemented');
    }

    generateToken(player, tokenName, additionalProperties) {
        throw new Error('generateToken: not implemented');
    }

    removeTokenFromPlay(token) {
        throw new Error('removeTokenFromPlay: not implemented');
    }
    // --- END AUTO-GENERATED STUBS ---
}

module.exports = Game;