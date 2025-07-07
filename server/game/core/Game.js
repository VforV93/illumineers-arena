const EventEmitter = require('events');

class Game extends EventEmitter {
    get allCards() {
        // return this.state.allCards.map((x) => this.getCard(x));
        return [];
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
    }
}

module.exports = Game;