const EventEmitter = require('events');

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
}

module.exports = Game;