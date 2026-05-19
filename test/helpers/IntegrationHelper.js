jasmine.DEFAULT_TIMEOUT_INTERVAL = 10000;

const GameStateBuilder = require('./GameStateBuilder.js');
const { MockUser, MockSocket } = require('./Mocks');
const { QueueHandler, parseQueueKey, getQueueKey } = require('../../server/gamenode/QueueHandler');
const { CardType } = require('../../server/game/core/Constants');
const { InkColor } = require('../../server/game/core/Constants');
const { Rarity } = require('../../server/game/core/Constants');
const { QueuedPlayerState } = require('../../server/gamenode/QueueHandler');
const { LorcanaGameFormat, GamesToWinMode, MatchmakingType } = require('../../server/LorcanaGameFormat');
const { DeckValidator } = require('../../server/utils/deck/DeckValidator');
const { Card } = require('../../server/game/core/card/Card');
const Helpers = require('../../server/game/core/utils/Helpers');
const { DeckValidationFailureReason } = require('../../server/utils/deck/DeckInterfaces');
const GameFlowWrapper = require('./GameFlowWrapper.js');

// this is a hack to get around the fact that our method for checking spec failures doesn't work in parallel mode
if (!jasmine.getEnv().configuration().random) {
    jasmine.getEnv().addReporter({
        specStarted(result) {
            jasmine.getEnv().currentSpec = result;
        },
        specDone() {
            jasmine.getEnv().currentSpec = null;
        }
    });
}


const gameStateBuilder = new GameStateBuilder();

global.integration = function (definitions) {
    describe('- integration -', function () {
        /**
         * @type {LorcanaTestContextRef}
         */
        const contextRef = {
            context: null,
            internalClasses: null,
            gameFlowWrapperOptions: {},
            setupTestAsync: async function (options) {
                await this.context.setupTestAsync(options);
            }
        };

        beforeEach(function () {
            process.env.ENVIRONMENT = 'development';

            var gameRouter = jasmine.createSpyObj('gameRouter', ['gameWon', 'playerLeft', 'handleError', 'handleGameEnd']);
            gameRouter.handleError.and.callFake((game, error) => {
                throw error;
            });

            const gameFlowWrapper = new GameFlowWrapper(
                gameStateBuilder.cardDataGetter,
                gameRouter,
                { id: '111', username: 'player1', settings: { optionSettings: { autoSingleTarget: false } } },
                { id: '222', username: 'player2', settings: { optionSettings: { autoSingleTarget: false } } },
                contextRef.gameFlowWrapperOptions
            );

            /** @type {LorcanaTestContext} */
            const newContext = {};

            /** @type {ClassesTestContext} */
            const internalClasses = {};

            this.contextRef = contextRef;
            contextRef.context = newContext;
            contextRef.internalClasses = internalClasses;

            internalClasses.Rarity = Rarity;
            internalClasses.CardType = CardType;
            internalClasses.InkColor = InkColor;
            internalClasses.QueuedPlayerState = QueuedPlayerState;
            internalClasses.LorcanaGameFormat = LorcanaGameFormat;
            internalClasses.GamesToWinMode = GamesToWinMode;
            internalClasses.MatchmakingType = MatchmakingType;
            internalClasses.parseQueueKey = parseQueueKey;
            internalClasses.getQueueKey = getQueueKey;
            internalClasses.Card = Card;
            internalClasses.DeckValidator = DeckValidator;
            internalClasses.deckValidationFailureReason = DeckValidationFailureReason;
            internalClasses.deckValidator = gameStateBuilder.deckValidator;
            internalClasses.deckBuilder = gameStateBuilder.deckBuilder;
            internalClasses.cardDataGetter = gameStateBuilder.cardDataGetter;
            internalClasses.gameStateBuilder = gameStateBuilder;
            internalClasses.Helpers = Helpers;
            internalClasses.MockSocket = MockSocket;
            internalClasses.user1 = new MockUser('id_1', 'Player1');
            internalClasses.user2 = new MockUser('id_2', 'Player2');
            internalClasses.user3 = new MockUser('id_3', 'Player3');
            internalClasses.user4 = new MockUser('id_4', 'Player4');
            internalClasses.socket1 = new MockSocket('socket1', internalClasses.user1);
            internalClasses.socket2 = new MockSocket('socket2', internalClasses.user2);
            internalClasses.socket3 = new MockSocket('socket3', internalClasses.user3);
            internalClasses.socket4 = new MockSocket('socket4', internalClasses.user4);
            internalClasses.queueHandler = new QueueHandler();

            gameStateBuilder.attachTestInfoToObj(this, gameFlowWrapper, 'player1', 'player2');
            gameStateBuilder.attachTestInfoToObj(newContext, gameFlowWrapper, 'player1', 'player2');
            gameStateBuilder.attachTestInfoToObj(contextRef, gameFlowWrapper, 'player1', 'player2');

            /**
             *
             * @param {LorcanaTestOptions} options
             */
            const setupGameStateWrapperAsync = async (options) => {
                // If this isn't an Undo Test, or this is an Undo Test that has the setup within the undoIt call rather than a beforeEach, run the setup.
                if (!newContext.isUndoTest || newContext.snapshotId) {
                    await gameStateBuilder.setupGameStateAsync(newContext, options);
                    gameStateBuilder.attachAbbreviatedContextInfo(newContext, contextRef);
                    newContext.hasSetupGame = false;  // TODO true in forceteki!
                    if (newContext.isUndoTest) {
                        newContext.snapshotId = newContext.game.enableUndo(() => {
                            return null; // newContext.game.takeSnapshot();
                        });
                    }
                }
            };

            this.setupTestAsync = newContext.setupTestAsync = setupGameStateWrapperAsync;

            // // used only for the "import all cards" test  //TODO make this work!
            // contextRef.buildImportAllCardsTools = () => ({
            //     deckBuilder: new DeckBuilder(gameStateBuilder.cardDataGetter),
            //     implementedCardsCtors: cards,
            //     unimplementedCardCtor: CardHelpers.createUnimplementedCard
            // });
        });

        afterEach(function() {
            const { context, internalClasses } = contextRef;

            // Clean up the QueueHandler's background interval so it doesn't keep the process alive
            if (internalClasses && internalClasses.queueHandler) {
                internalClasses.queueHandler.destroy();
            }

            // this is a hack to get around the fact that our method for checking spec failures doesn't work in parallel mode
            const parallelMode = jasmine.getEnv().configuration().random;

            // if there were already exceptions in the test case, don't bother checking the prompts after
            if (
                !parallelMode && jasmine.getEnv().currentSpec.failedExpectations.some(
                    (expectation) => expectation.message.startsWith('Error:') ||
                      expectation.message.startsWith('TestSetupError:')
                )
            ) {
                return;
            }
        });

        definitions(contextRef);
    });
};


const jit = it;
global.undoIt = function(expectation, assertion, timeout) {
    jit(expectation + ' (with Undo)', async function() {
        /** @type {LorcanaTestContext} */
        const context = this.contextRef.context;
        context.isUndoTest = true;

        // If the game setup was in a beforeEach before this was called, take a snapshot.
        if (context.hasSetupGame) {
            context.snapshotId = context.game.enableUndo(() => {
                return context.game.takeSnapshot();
            });
        }

        if (context.snapshotId === -1) {
            throw new Error('Snapshot ID invalid');
        }

        await assertion();
        if (context.snapshotId == null) {
            // Snapshot was taken outside of the Action Phase. Not worth testing en-masse, just let the test end assuming no issues on the first run.
            return;
        }
        // const rolledBack = context.game.enableUndo(() => {
        //     return context.game.rollbackToSnapshot(context.snapshotId);
        // });
        // if (!rolledBack) {
        //     // Probably want this to throw an error later, but for now this will let us filter out tests outside the scope vs tests that are actually breaking rollback.
        //     return;
        // }
        // await assertion();
    }, timeout);
};