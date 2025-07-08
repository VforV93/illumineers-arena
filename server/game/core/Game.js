const EventEmitter = require('events');
const Contract = require('./utils/Contract.js');
const { AbilityContext } = require('./ability/AbilityContext.js');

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
    }

    /**
     * Creates a step which calls a handler function
     * @param {() => void} handler - () => void
     * @param {string} stepName
     */
    queueSimpleStep(handler, stepName) {
        // this.pipeline.queueStep(new SimpleStep(this, handler, stepName));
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
        return resolver;
    }
}

module.exports = Game;