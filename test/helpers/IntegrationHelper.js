const GameStateBuilder = require('./GameStateBuilder.js');
const { MockUser, MockSocket } = require('./Mocks');
const QueueHandler = require('../../server/gamenode/QueueHandler').QueueHandler;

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
            setupTestAsync: async function (options) {
                await this.context.setupTestAsync(options);
            }
        };

        beforeEach(function () {
            process.env.ENVIRONMENT = 'development';

            /** @type {LorcanaTestContext} */
            const newContext = {};
            this.contextRef = contextRef;
            contextRef.context = newContext;

            gameStateBuilder.attachTestInfoToObj(newContext);
            newContext.Helpers = require('../../server/game/core/utils/Helpers');
            newContext.Card = require('../../server/game/core/card/Card').Card;
            newContext.user1 = new MockUser('id_1', 'Player1');
            newContext.user2 = new MockUser('id_2', 'Player2');
            newContext.user3 = new MockUser('id_3', 'Player3');
            newContext.user4 = new MockUser('id_4', 'Player4');
            newContext.socket1 = new MockSocket('socket1', newContext.user1);
            newContext.socket2 = new MockSocket('socket2', newContext.user2);
            newContext.socket3 = new MockSocket('socket3', newContext.user3);
            newContext.socket4 = new MockSocket('socket4', newContext.user4);
            newContext.queueHandler = new QueueHandler();
            newContext.MockSocket = require('./Mocks').MockSocket;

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
            const { context } = contextRef;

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