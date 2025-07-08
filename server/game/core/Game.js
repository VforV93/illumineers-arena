const EventEmitter = require('events');
const Contract = require('./utils/Contract.js');
const { AbilityContext } = require('./ability/AbilityContext.js');
const { EventWindow } = require('./event/EventWindow.js');

class Game extends EventEmitter {
    #debug;

    get allCards() {
        // return this.state.allCards.map((x) => this.getCard(x));
        return [];
    }

    get isDebugPipeline() {
        return this.#debug.pipeline;
    }

    constructor(details, options) {
        super();

        /** @type { EventWindow } */
        this.currentEventWindow = null;

        this.state = {
            initialFirstPlayer: null,
            initiativePlayer: null,
            actionPhaseActivePlayer: null,
            roundNumber: 0,
            isInitiativeClaimed: false,
            allCards: []
        };

        this.router = options.router;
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