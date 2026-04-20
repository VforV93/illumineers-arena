/**
 * Integration tests for the mulligan timer reset feature.
 *
 * These tests verify:
 * - Mulligan prompt starts each player's timer at 45 seconds (not 150)
 * - After all mulligans complete, timers are reset to 150 seconds
 * - During mulligan, the non-mulliganing player's timer is paused
 * - Later turn rotation still refreshes to 150 seconds
 */

/**
 * Find the player who currently has interactive buttons in their prompt.
 * Used to find who is being prompted (as opposed to the waiting player).
 */
function getPlayerWithButtons(game) {
    return game.getPlayers().find((p) => {
        const prompt = p.currentPrompt();
        return prompt && prompt.buttons && prompt.buttons.length > 0;
    });
}

/**
 * Click a prompt button by text for the given player.
 */
function clickPromptButton(game, player, buttonText) {
    const prompt = player.currentPrompt();
    const button = prompt.buttons.find((b) => b.text.toLowerCase() === buttonText.toLowerCase());
    if (!button) {
        const available = (prompt.buttons || []).map((b) => `'${b.text}'`).join(', ');
        throw new Error(
            `Button '${buttonText}' not found for ${player.name}. ` +
            `Prompt title: '${prompt.menuTitle}'. Available buttons: ${available || '(none)'}`
        );
    }
    game.menuButton(player.id, button.arg, button.uuid, button.method);
    game.continue();
}

/**
 * Drive the RollDicePrompt to completion so that firstPlayerChooser is set.
 * Called when the game is stuck at "Rolling..." before the ChooseModal.
 */
function skipDiceRoll(game) {
    const MAX_ITERATIONS = 20;
    let iterations = 0;

    const isDiceRollActive = () => game.getPlayers().some((p) => {
        const prompt = p.currentPrompt();
        return prompt && prompt.promptTitle === 'Roll for First Player';
    });

    while (isDiceRollActive()) {
        if (++iterations > MAX_ITERATIONS) {
            throw new Error('Dice roll did not resolve after 20 attempts');
        }

        // Step 1: have each player who hasn't rolled yet, roll
        for (const player of game.getPlayers()) {
            const prompt = player.currentPrompt();
            if (!prompt || prompt.menuTitle !== 'Rolling...') {
                continue;
            }
            const rollButton = prompt.buttons && prompt.buttons.find((b) => b.arg === 'roll');
            if (rollButton && !rollButton.disabled) {
                game.menuButton(player.id, rollButton.arg, rollButton.uuid, rollButton.command || 'menuButton');
                game.continue();
            }
        }

        // Step 2: send acks for players in tieLocked or resultsLocked
        for (const player of game.getPlayers()) {
            if (!isDiceRollActive()) {
                break;
            }
            const prompt = player.currentPrompt();
            if (!prompt) {
                continue;
            }
            if (prompt.menuTitle === 'It\'s a tie!' || prompt.menuTitle === 'Dice rolled!') {
                game.menuButton(player.id, 'ack', prompt.promptUuid, 'menuButton');
                game.continue();
            }
        }
    }
}

/**
 * Advance through the "choose first player" prompt.
 * Returns the initialFirstPlayer selected.
 */
function advancePastFirstPlayerChoice(game) {
    // Drive through the dice roll phase that precedes the ChooseModal
    skipDiceRoll(game);

    // The prompted player (die winner) clicks 'Yourself' to be first
    const dieWinner = getPlayerWithButtons(game);
    if (!dieWinner) {
        throw new Error('No player has buttons in their prompt - expected "choose first player" prompt');
    }
    clickPromptButton(game, dieWinner, 'Yourself');
    return game.initialFirstPlayer;
}

describe('Mulligan Timer Reset', function() {
    integration(function(contextRef) {
        contextRef.gameFlowWrapperOptions = { useActionTimer: true };

        async function setupTimerTestGame() {
            const { deckBuilder } = contextRef.internalClasses;
            const { game, player1Object: player1, player2Object: player2, startGameAsync } = contextRef.context;
            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');

            game.selectDeck(player1.id, deck1);
            game.selectDeck(player2.id, deck2);

            await startGameAsync();

            return { game, player1, player2 };
        }

        describe('Test 0: Choose first player prompt starts timer at ~30 seconds', function() {
            it('should give the die winner 30 seconds to choose who starts', async function() {
                const { game } = await setupTimerTestGame();

                // Drive through the dice roll phase first, then we're at the ChooseModal
                skipDiceRoll(game);
                const dieWinner = getPlayerWithButtons(game);
                expect(dieWinner).toBeDefined();

                // The die winner's timer should be running at ~30 seconds
                expect(dieWinner.actionTimer.isRunning).toBe(true, 'die winner timer should be running during choose first player');
                expect(dieWinner.actionTimer.timeRemaining).toBeGreaterThanOrEqual(29);
                expect(dieWinner.actionTimer.timeRemaining).toBeLessThanOrEqual(30);
            });
        });

        describe('Test 1: Mulligan prompt starts first player timer at ~45 seconds', function() {
            it('should give the first mulliganing player 45 seconds (not 150)', async function() {
                const { game } = await setupTimerTestGame();

                const firstMulliganPlayer = advancePastFirstPlayerChoice(game);

                // Timer should be running (not paused, not stopped) with ~45 seconds
                expect(firstMulliganPlayer.actionTimer.isRunning).toBe(true, 'first player timer should be running during mulligan');
                expect(firstMulliganPlayer.actionTimer.isPaused).toBe(false, 'first player timer should not be paused during mulligan');
                expect(firstMulliganPlayer.actionTimer.timeRemaining).toBeGreaterThanOrEqual(44);
                expect(firstMulliganPlayer.actionTimer.timeRemaining).toBeLessThanOrEqual(45);
            });
        });

        describe('Test 2: Second player mulligan also starts with 45 seconds', function() {
            it('should give the second mulliganing player 45 seconds after the first completes', async function() {
                const { game } = await setupTimerTestGame();

                const firstMulliganPlayer = advancePastFirstPlayerChoice(game);
                const secondMulliganPlayer = firstMulliganPlayer.opponent;

                // First player keeps their starting hand (clicks Done)
                clickPromptButton(game, firstMulliganPlayer, 'Done');

                // Now second player should be in their mulligan prompt with ~45 seconds
                expect(secondMulliganPlayer.actionTimer.isRunning).toBe(true, 'second player timer should be running during their mulligan');
                expect(secondMulliganPlayer.actionTimer.isPaused).toBe(false, 'second player timer should not be paused during their mulligan');
                expect(secondMulliganPlayer.actionTimer.timeRemaining).toBeGreaterThanOrEqual(44);
                expect(secondMulliganPlayer.actionTimer.timeRemaining).toBeLessThanOrEqual(45);
            });
        });

        describe('Test 3: Inactive player is paused during mulligan', function() {
            it('should pause the non-mulliganing player timer while the other player mulligans', async function() {
                const { game } = await setupTimerTestGame();

                const firstMulliganPlayer = advancePastFirstPlayerChoice(game);
                const secondMulliganPlayer = firstMulliganPlayer.opponent;

                // While first player mulligans, second player should be paused
                expect(secondMulliganPlayer.actionTimer.isPaused).toBe(true, 'waiting player timer should be paused during opponent mulligan');
                expect(secondMulliganPlayer.actionTimer.isRunning).toBe(false, 'waiting player timer should not be running during opponent mulligan');
            });
        });

        describe('Test 4: First turn starts from fresh 150 seconds after mulligan completes', function() {
            it('should reset both timers to ~150 seconds after both mulligans complete', async function() {
                const { game } = await setupTimerTestGame();

                const firstMulliganPlayer = advancePastFirstPlayerChoice(game);
                const secondMulliganPlayer = firstMulliganPlayer.opponent;

                // Both players keep their starting hands
                clickPromptButton(game, firstMulliganPlayer, 'Done');
                clickPromptButton(game, secondMulliganPlayer, 'Done');

                // Mulligan is complete. The game moves to the action phase.
                expect(game.currentPhase).toBe('action');

                // Active player's timer should be running at ~150 seconds
                expect(firstMulliganPlayer.actionTimer.timeRemaining).toBeGreaterThanOrEqual(148);
                expect(firstMulliganPlayer.actionTimer.timeRemaining).toBeLessThanOrEqual(150);

                // Inactive player's timer should be paused at ~150 seconds (not at 45 from mulligan)
                expect(secondMulliganPlayer.actionTimer.timeRemaining).toBeGreaterThanOrEqual(148);
                expect(secondMulliganPlayer.actionTimer.timeRemaining).toBeLessThanOrEqual(150);
            });
        });

        describe('Test 5: Later turn rotation still refreshes to 150 seconds', function() {
            it('should give the next active player ~150 seconds when a turn rotates in the action phase', async function() {
                const { game } = await setupTimerTestGame();

                const firstMulliganPlayer = advancePastFirstPlayerChoice(game);
                const secondMulliganPlayer = firstMulliganPlayer.opponent;

                // Complete both mulligans
                clickPromptButton(game, firstMulliganPlayer, 'Done');
                clickPromptButton(game, secondMulliganPlayer, 'Done');

                // Now in action phase. First player passes their turn.
                clickPromptButton(game, firstMulliganPlayer, 'Pass');

                // Now it's second player's turn.
                // The second player's timer should be running at ~150s (fresh, not leftover from mulligan)
                expect(secondMulliganPlayer.actionTimer.isRunning).toBe(true, 'second player timer should be running after turn rotation');
                expect(secondMulliganPlayer.actionTimer.timeRemaining).toBeGreaterThanOrEqual(148);
                expect(secondMulliganPlayer.actionTimer.timeRemaining).toBeLessThanOrEqual(150);
            });
        });
    });
});
