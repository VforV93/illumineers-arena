const EventEmitter = require('events');
const seedrandom = require('seedrandom');

const { Player } = require('./Player.js');
const Contract = require('./utils/Contract.js');
const { AbilityContext } = require('./ability/AbilityContext.js');
const { EventWindow, TriggerHandlingMode } = require('./event/EventWindow.js');
const { GameStateManager } = require('./GameStateManager.js');
const { OngoingEffectEngine } = require('./ongoingEffect/OngoingEffectEngine.js');
const { GamePipeline } = require('./GamePipeline.js');
const { Card } = require('./card/Card.js');
const { AlertType, ZoneName } = require('./Constants.js');
const { Spectator } = require('../../Spectator.js');
const { GameChat } = require('./chat/GameChat.js');
const GameOverPrompt = require('./gameSteps/prompts/GameOverPrompt.js');
const { PlayZone } = require('./zone/PlayZone.js');
const { GameEvent } = require('./event/GameEvent.js');

class Game extends EventEmitter {
    #debug;


    get roundNumber() {
        return this.state.roundNumber;
    }

    get allCards() {
        // return this.state.allCards.map((x) => this.getCard(x));
        return [];
    }

    get isDebugPipeline() {
        return this.#debug.pipeline;
    }

    constructor(details, options) {
        super();

        this.ongoingEffectEngine = new OngoingEffectEngine(this);

        this.gameChat = new GameChat(details.pushUpdate);

        this.pipeline = new GamePipeline();
        this.id = details.id;

        this.playersAndSpectators = {};

        this.gameObjectManager = new GameStateManager(this);

        this.userTimeoutDisconnect = details.userTimeoutDisconnect;

        /** @type { EventWindow } */
        this.currentEventWindow = null;
        this.currentPhase = null;
        this.currentOpenPrompt = null;
        this.buildSafeTimeoutHandler = details.buildSafeTimeout;

        this.state = {
            initialFirstPlayer: null,  // TODO: rename this to decide first player
            initiativePlayer: null,
            actionPhaseActivePlayer: null,
            roundNumber: 0,
            allCards: []
        };

        this.stateWatcherRegistrar = null;  //  new StateWatcherRegistrar(this);
        this.movedCards = [];

        this.randomGenerator = seedrandom();

        /** type {AbilityResolver | null} */  // TODO: fix this
        this.currentAbilityResolver = null;

        this.playZone = new PlayZone(this);

        this.router = options.router;
    }

    /**
     * Adds a message to the in-game chat e.g 'Robin draws 1 card'
     * @param {String} message to display (can include {i} references to args)
     * @param {Array} args to match the references in @string
     */
    addMessage() {
        // @ ts-expect-error  TODO: re introduce this once gameChat is here
        // this.gameChat.addMessage(...arguments);
        console.log(...arguments);
    }

    /**
         * Checks if a player is a spectator
         * param {Player | Spectator} player  TODO: fix this
         * @returns {player is Spectator}
         */
    isSpectator(player) {
        return false;  // player.constructor === Spectator;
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


    /**
     * Checks if a player is a player
     * param {Player | Spectator} player  TODO: fix this
     * @returns {player is Player}
     */
    isPlayer(player) {
        return !this.isSpectator(player);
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
        return null;  // this.currentPhase === PhaseName.Action ? this.actionPhaseActivePlayer : this.initiativePlayer;
    }

    /**
     * Get all players (not spectators) in the game
     * @returns {Player[]}
     */
    getPlayers() {
        return Object.values(this.playersAndSpectators).filter((player) => this.isPlayer(player));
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
     * Returns all cards which matching the passed predicated function from either players arenas
     * @param {(card: Card) => boolean} predicate - card => Boolean
     * @returns {Array} Array of DrawCard objects
     */
    findAnyCardsInPlay(predicate = () => true) {
        // return this.allArenas.getCards({ condition: predicate });  we don;t have many arenas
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
     * Display message declaring victory for one player, and record stats for
     * the game
     * @param {Player | Player[]} winner
     * @param {String} reason
     */
    endGame(winner, reason) {
        if (this.winner) {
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
        if (Array.isArray(winner)) {
            this.winner = winner.map((w) => w.name);
            this.addMessage('The game ends in a draw');
        } else {
            this.winner = [winner.name];
            this.addMessage('{0} has won the game', winner);
        }
        this.finishedAt = new Date();
        this.gameEndReason = reason;
        // this.router.gameWon(this, reason, winner);
        // TODO Tests failed since this.router doesn't exist for them we use an if statement to unblock.
        // TODO maybe later on we could have a check here if the environment test?
        if (typeof this.router.sendGameState === 'function') {
            this.router.sendGameState(this); // call the function if it exists
        } else {
            this.queueStep(new GameOverPrompt(this, winner));
        }
    }

    /**
     * Prompts a player with a multiple choice menu
     * @param {Player} player
     * @param {Object} properties - see handlermenuprompt.js
     */
    promptWithHandlerMenu(player, properties) {
        Contract.assertNotNullLike(player);

        // TODO: implement this
        // if (properties.multiSelect) {
        //     this.queueStep(new HandlerMenuMultipleSelectionPrompt(this, player, properties));
        // } else {
        //     this.queueStep(new HandlerMenuPrompt(this, player, properties));
        // }
        throw new Error('promptWithHandlerMenu: to be implemented');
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

        this.queueStep(null);  //  new SelectCardPrompt(this, player, properties)  TODO: put this back once SelectCardPrompt is implemented
    }

    /**
     * Creates a step which calls a handler function
     * @param {() => void} handler - () => void
     * @param {string} stepName
     */
    queueSimpleStep(handler, stepName) {
        // this.pipeline.queueStep(new SimpleStep(this, handler, stepName));
        throw new Error('queueSimpleStep: to be implemented');
    }


    /**
     * Resolves a card ability
     * @param {AbilityContext} context - see AbilityContext.js
     * @param {string[]} [ignoredRequirements=[]]
     * returns {AbilityResolver}
     */
    resolveAbility(context, ignoredRequirements = []) {
        let resolver = null;  // new AbilityResolver(this, context, false, null, null, ignoredRequirements);
        // this.queueStep(resolver);
        throw new Error('resolveAbility: to be implemented');
        return resolver;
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
        throw new Error('resolveGameState: to be implemented');
        // if (events.length > 0) {
        //     // check for any delayed effects which need to fire
        //     this.ongoingEffectEngine.checkDelayedEffects(events);
        // }

        // // check for a game state change (recalculating attack stats if necessary)
        // if (
        //     // (!this.currentAttack && this.ongoingEffectEngine.resolveEffects(hasChanged)) ||
        //     this.ongoingEffectEngine.resolveEffects(hasChanged) || hasChanged
        // ) {
        //     this.checkWinCondition();
        //     // if the state has changed, check for:

        //     // - any defeated units
        //     this.findAnyCardsInPlay((card) => card.isUnit()).forEach((card) => card.checkDefeatedByOngoingEffect());
        // }
    }

    /**
     * Registers that a card has been moved to a different zone and therefore requires updating in the
     * next call to resolveGameState
     * @param {Card} card
     */
    registerMovedCard(card) {
        this.movedCards.push(card);
    }
}

module.exports = Game;