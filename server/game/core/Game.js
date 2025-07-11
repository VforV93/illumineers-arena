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

        this.pipeline = new GamePipeline();

        this.playersAndSpectators = {};

        this.gameObjectManager = new GameStateManager(this);

        /** @type { EventWindow } */
        this.currentEventWindow = null;

        this.state = {
            initialFirstPlayer: null,  // TODO: rename this to decide first player
            initiativePlayer: null,
            actionPhaseActivePlayer: null,
            roundNumber: 0,
            allCards: []
        };

        this.randomGenerator = seedrandom();

        this.playZone = null;  // new PlayZone(this, ZoneName.Play); TODO: to be implemented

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

    /**
     * Prompts a player with a multiple choice menu
     * param {Player} player  TODO fix here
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
}

module.exports = Game;