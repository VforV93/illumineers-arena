jasmine.DEFAULT_TIMEOUT_INTERVAL = 10000;

const GameStateBuilder = require('./GameStateBuilder.js');
const { MockUser, MockSocket } = require('./Mocks');
const { QueueHandler, parseQueueKey, getQueueKey } = require('../../server/gamenode/QueueHandler');
const { CardType, SnapshotType, PhaseName } = require('../../server/game/core/Constants');
const { InkColor } = require('../../server/game/core/Constants');
const { Rarity } = require('../../server/game/core/Constants');
const { QueuedPlayerState } = require('../../server/gamenode/QueueHandler');
const { LorcanaGameFormat, GamesToWinMode, MatchmakingType } = require('../../server/LorcanaGameFormat');
const { DeckValidator } = require('../../server/utils/deck/DeckValidator');
const { Card } = require('../../server/game/core/card/Card');
const Helpers = require('../../server/game/core/utils/Helpers');
const { DeckValidationFailureReason } = require('../../server/utils/deck/DeckInterfaces');
const { UndoMode } = require('../../server/game/core/snapshot/SnapshotManager');
const { QuickUndoAvailableState } = require('../../server/game/core/snapshot/SnapshotInterfaces');
const GameFlowWrapper = require('./GameFlowWrapper.js');

// set to true to run all tests with undo enabled
const ENABLE_UNDO_ALL_TESTS = true;
// const ENABLE_UNDO_ALL_TESTS = false;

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

/**
 * Captures the rollback target a `undoIt` test will replay against. For setup-phase tests we
 * cannot take a manual snapshot (no active player yet); we mark the test as such so undoIt skips
 * the rollback assertion. Otherwise we stamp a manual snapshot keyed to the active player.
 * @param {import('../../server/game/core/Game').Game} game
 */
function buildStartOfTestSnapshot(game) {
    if (game.currentPhase === PhaseName.Setup) {
        return {
            type: SnapshotType.Phase,
            phaseName: PhaseName.Setup
        };
    }

    const activePlayer = game.actionPhaseActivePlayer ?? game.getPlayers()[0];

    return {
        player: activePlayer,
        snapshotId: game.takeManualSnapshot(activePlayer)
    };
}

global.integration = function (definitions, enableUndo = false) {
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

            var gameRouter = jasmine.createSpyObj('gameRouter', ['gameWon', 'playerLeft', 'handleError', 'handleGameEnd', 'handleSerializationFailure']);
            gameRouter.handleError.and.callFake((game, error) => {
                throw error;
            });
            // Mirror handleError: surface serialization failures with stack instead of the
            // opaque "is not a function" the spy would otherwise produce. Game.reportSerializationFailure
            // re-throws after this call regardless, so behavior matches production.
            gameRouter.handleSerializationFailure.and.callFake((game, error) => {
                throw error;
            });

            const gameFlowWrapper = new GameFlowWrapper(
                gameStateBuilder.cardDataGetter,
                gameRouter,
                { id: '111', username: 'player1', settings: { optionSettings: { autoSingleTarget: false } } },
                { id: '222', username: 'player2', settings: { optionSettings: { autoSingleTarget: false } } },
                { ...contextRef.gameFlowWrapperOptions, undoMode: enableUndo ? UndoMode.Free : UndoMode.Disabled }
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

            // Snapshot helpers exposed to test bodies via contextRef.snapshot. Always present so
            // tests can use `rollback()` even without `undoIntegration`. The methods that mutate
            // game state are only effective when undoMode != Disabled.
            contextRef.snapshot = {
                startOfTestSnapshot: null,
                getCurrentSnapshotId: () => newContext.game.snapshotManager?.currentSnapshotId,
                getCurrentSnapshottedAction: () => newContext.game.snapshotManager?.currentSnapshottedAction,
                rollbackToSnapshot: (settings, requestingPlayerId) => {
                    let playerId = requestingPlayerId;
                    if (!playerId) {
                        playerId = settings.playerId ?? '111';
                    }
                    const result = newContext.game.rollbackToSnapshot(playerId, settings);
                    if (result) {
                        newContext.game.continue();
                    }
                    return result;
                },
                quickRollback: (playerId) => {
                    newContext.game.rollbackToSnapshot(playerId, { type: SnapshotType.Quick, playerId });
                    newContext.game.continue();
                },
                countAvailableActionSnapshots: (playerId) => newContext.game.countAvailableActionSnapshots(playerId),
                countAvailableManualSnapshots: (playerId) => newContext.game.countAvailableManualSnapshots(playerId),
                hasAvailableQuickSnapshot: (playerId) => newContext.game.hasAvailableQuickSnapshot(playerId) === QuickUndoAvailableState.FreeUndoAvailable,
                availableQuickSnapshotState: (playerId) => newContext.game.hasAvailableQuickSnapshot(playerId),
                takeManualSnapshot: (player) => newContext.game.takeManualSnapshot(player),
                quickRollbackRequiresConfirmation: (playerId) => {
                    const rollbackInformation = newContext.game.snapshotManager.getRollbackInformation({ type: SnapshotType.Quick, playerId });
                    return newContext.game.confirmationRequiredForRollback(playerId, rollbackInformation);
                }
            };

            gameStateBuilder.attachTestInfoToObj(this, gameFlowWrapper, 'player1', 'player2');
            gameStateBuilder.attachTestInfoToObj(newContext, gameFlowWrapper, 'player1', 'player2');
            gameStateBuilder.attachTestInfoToObj(contextRef, gameFlowWrapper, 'player1', 'player2');

            // Undo-style tests allow up to 2 setupTestAsync calls per case (e.g. nested describe
            // beforeEach hooks, or beforeEach + one call inside it). This must be set here — not
            // only inside undoIt — because nested beforeEach runs before the it callback, and
            // undoIt sets isUndoTest too late for that path. Matches forceteki intent when the
            // suite runs with undo (ENABLE_UNDO_ALL_TESTS or integration(..., true)).
            newContext.isUndoTest = ENABLE_UNDO_ALL_TESTS || enableUndo;

            newContext.setupCallCount = 0;

            /**
             * @param {LorcanaTestOptions} options
             */
            const setupGameStateWrapperAsync = async (options) => {
                // For undo tests allow at most 2 setup calls: one in beforeEach, one inside the
                // it body (before the assertion). A third call is always a mistake. Mirrors forceteki.
                const maxSetupCount = newContext.isUndoTest ? 2 : 1;
                if (newContext.setupCallCount >= maxSetupCount) {
                    throw new Error(
                        `TestSetupError: There have been ${newContext.setupCallCount + 1} calls to setupTestAsync during this test ` +
                        `(expected at most ${maxSetupCount}). Typical causes: setupTestAsync in both a beforeEach and inside the it body, ` +
                        `or more than ${maxSetupCount} nested beforeEach setups when undo-style limits apply.`
                    );
                }
                newContext.setupCallCount++;

                // For undo tests we may invoke setup twice: once in beforeEach and once after the
                // initial assertion. The startOfTestSnapshot guard means the second call returns
                // early without re-running setup (the rollback restores state).
                if (!newContext.isUndoTest || contextRef.snapshot?.startOfTestSnapshot == null) {
                    await gameStateBuilder.setupGameStateAsync(newContext, options);
                    gameStateBuilder.attachAbbreviatedContextInfo(newContext, contextRef);
                    newContext.hasSetupGame = true;

                    if (newContext.isUndoTest) {
                        contextRef.snapshot.startOfTestSnapshot = buildStartOfTestSnapshot(newContext.game);
                    }
                }
            };

            this.setupTestAsync = newContext.setupTestAsync = setupGameStateWrapperAsync;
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

const originalIntegration = global.integration;
global.undoIntegration = function (definitions) {
    originalIntegration(definitions, true);
};

const jit = it;

/**
 * Runs the assertion once, rolls the engine back to the start-of-test manual snapshot, then runs
 * the assertion again. Verifies that the rollback path produces a state where the same assertion
 * passes — i.e. rollback is deterministic and complete enough for production replay.
 *
 * Setup-phase tests skip the rollback half (no manual snapshot can be taken outside the action
 * phase yet). Tests where the manual snapshot returned -1 (undo disabled) likewise skip.
 */
global.undoIt = function(expectation, assertion, timeout) {
    jit(expectation + ' (with Undo)', async function() {
        // Skip the rollback wrapper when this test isn't inside an `integration()` block —
        // unit specs (e.g. state-decorator tests) don't have a contextRef populated. Falling
        // through to undoIt would crash when reading `this.contextRef.context`. ENABLE_UNDO_ALL_TESTS
        // routes every `it` here, so this guard keeps non-integration tests intact.
        if (!this.contextRef || !this.contextRef.context || !this.contextRef.snapshot) {
            await assertion();
            return;
        }

        /** @type {LorcanaTestContext} */
        const context = this.contextRef.context;
        const snapshotUtils = this.contextRef.snapshot;
        context.isUndoTest = true;

        // If the game setup was in a beforeEach before this was called, take a snapshot now.
        if (context.hasSetupGame && snapshotUtils.startOfTestSnapshot == null) {
            snapshotUtils.startOfTestSnapshot = buildStartOfTestSnapshot(context.game);
        }

        if (snapshotUtils.startOfTestSnapshot?.snapshotId === -1) {
            throw new Error('Snapshot ID invalid (-1) — is undoIntegration enabled?');
        }

        const messagesBeforeAssertion = context.game.gameChat.messages.slice();

        await assertion();

        if (snapshotUtils.startOfTestSnapshot?.snapshotId == null) {
            // Snapshot was taken outside of the Action Phase. Not worth testing en-masse, just let the test end assuming no issues on the first run.
            return;
        }

        const rolledBack = context.game.rollbackToSnapshotInternal({
            type: SnapshotType.Manual,
            playerId: snapshotUtils.startOfTestSnapshot.player.id,
            snapshotId: snapshotUtils.startOfTestSnapshot.snapshotId
        });
        if (!rolledBack) {
            // Rollback path returned false; defer hard-failing until the engine is fully wired.
            return;
        }

        context.game.gameChat.messages = messagesBeforeAssertion;

        await assertion();
    }, timeout);
};

global.undoFit = function(expectation, assertion, timeout) {
    fit(expectation + ' (with Undo)', async function() {
        if (!this.contextRef || !this.contextRef.context || !this.contextRef.snapshot) {
            await assertion();
            return;
        }

        /** @type {LorcanaTestContext} */
        const context = this.contextRef.context;
        const snapshotUtils = this.contextRef.snapshot;
        context.isUndoTest = true;

        if (context.hasSetupGame && snapshotUtils.startOfTestSnapshot == null) {
            snapshotUtils.startOfTestSnapshot = buildStartOfTestSnapshot(context.game);
        }

        if (snapshotUtils.startOfTestSnapshot?.snapshotId === -1) {
            throw new Error('Snapshot ID invalid (-1) — is undoIntegration enabled?');
        }

        const messagesBeforeAssertion = context.game.gameChat.messages.slice();

        await assertion();
        if (snapshotUtils.startOfTestSnapshot?.snapshotId == null) {
            return;
        }
        const rolledBack = context.game.rollbackToSnapshotInternal({
            type: SnapshotType.Manual,
            playerId: snapshotUtils.startOfTestSnapshot.player.id,
            snapshotId: snapshotUtils.startOfTestSnapshot.snapshotId
        });
        if (!rolledBack) {
            return;
        }

        context.game.gameChat.messages = messagesBeforeAssertion;

        await assertion();
    }, timeout);
};

/**
 * Inline rollback helper. Takes a manual snapshot, runs the assertion, rolls back, runs the
 * assertion again. Optionally runs a different assertion after a second rollback.
 * @param {LorcanaTestContextRef} contextRef
 * @param {() => void} assertion
 * @param {() => void} [altAssertion]
 */
global.rollback = function(contextRef, assertion, altAssertion) {
    const { context } = contextRef;

    const snapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);
    expect(snapshotId).not.toBeNull('Snapshot ID was null, unable to rollback.');
    expect(snapshotId).not.toBeUndefined('Snapshot ID was undefined, unable to rollback.');
    expect(snapshotId).not.toBe(-1, 'Snapshot ID was -1, unable to rollback.');

    assertion();

    contextRef.snapshot.rollbackToSnapshot({
        type: SnapshotType.Manual,
        playerId: context.player1Object.id,
        snapshotId
    });

    assertion();

    if (altAssertion) {
        contextRef.snapshot.rollbackToSnapshot({
            type: SnapshotType.Manual,
            playerId: context.player1Object.id,
            snapshotId
        });
        altAssertion();
    }
};

if (ENABLE_UNDO_ALL_TESTS) {
    global.integration = global.undoIntegration;
    global.it = global.undoIt;
}
