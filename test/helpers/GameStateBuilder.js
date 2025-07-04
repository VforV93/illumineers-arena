const fs = require('fs');
const { UnitTestCardDataGetter } = require('../../server/utils/cardData/UnitTestCardDataGetter');
const { DeckValidator } = require('../../server/utils/deck/DeckValidator');
const { LorcanaGameFormat } = require('../../server/LorcanaGameFormat');
const { DeckValidationFailureReason } = require('../../server/utils/deck/DeckInterfaces');
const { CardType } = require('../../server/game/core/Constants');
const { InkColor } = require('../../server/game/core/Constants');
const { Rarity } = require('../../server/game/core/Constants');
const { QueuedPlayerState } = require('../../server/gamenode/QueueHandler');

class GameStateBuilder {
    constructor() {
        const directory = 'test/json';
        if (!fs.existsSync(directory)) {
            throw new TestSetupError(`Json card definitions folder ${directory} not found, please run 'npm run get-cards'`);
        }

        this.proxiedGameFlowWrapperMethods = [];
        this.cardDataGetter = new UnitTestCardDataGetter(directory);

        const allCardsData = [];
        for (const cardId of this.cardDataGetter.cardIds) {
            allCardsData.push(this.cardDataGetter.getCardSync(cardId));
        }
        this.deckValidator = new DeckValidator(allCardsData, this.cardDataGetter.setCodeMap);
    }


    /**
     * @param {any} toObj
     * @param {GameFlowWrapper} gameFlowWrapper
     * @param {DeckBuilder} deckBuilder
     * @param {string} player1Name
     * @param {string} player2Name
     */
    attachTestInfoToObj(toObj) {
        toObj.CardType = CardType;
        toObj.InkColor = InkColor;
        toObj.Rarity = Rarity;
        toObj.QueuedPlayerState = QueuedPlayerState;
        toObj.LorcanaGameFormat = LorcanaGameFormat;
        toObj.deckValidator = this.deckValidator;
        toObj.DeckValidator = DeckValidator;
        toObj.deckValidationFailureReason = DeckValidationFailureReason;

        // attach the game flow wrapper methods directly to the object so they can be called like e.g. 'toObj.setDamage()`
        this.proxiedGameFlowWrapperMethods.forEach((method) => {
            toObj[method] = (...args) => gameFlowWrapper[method].apply(gameFlowWrapper, args);
        });
    }
}

module.exports = GameStateBuilder;