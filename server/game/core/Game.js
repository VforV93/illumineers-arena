const EventEmitter = require('events');

class Game extends EventEmitter {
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