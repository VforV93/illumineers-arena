/**
 * Tests for ChooseFirstPlayerPhase — verifying that:
 * - A dice roll is shown when no preselectedFirstPlayerId is set (game 1 of any match type)
 * - No dice roll is shown when preselectedFirstPlayerId is set (Bo3 game 2/3 transition)
 *   and instead the preselected player (previous game's loser) gets the ChooseModal directly
 */

import { isDiceRollActive, skipDiceRoll } from '../../helpers/DiceRollTestHelper';

// ─── Block A: no preselectedFirstPlayerId ────────────────────────────────────
describe('ChooseFirstPlayer — without preselectedFirstPlayerId (game 1 of any match type)', function () {
    integration(function (contextRef) {
        // gameFlowWrapperOptions left as default {} — no preselectedFirstPlayerId

        async function startGame() {
            const { deckBuilder } = contextRef.internalClasses;
            const { game, player1Object: player1, player2Object: player2, startGameAsync } = contextRef.context;
            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            game.selectDeck(player1.id, deck1);
            game.selectDeck(player2.id, deck2);
            await startGameAsync();
            return { game };
        }

        describe('dice roll prompt', function () {
            it('should show the dice roll prompt to both players immediately on game start', async function () {
                const { game } = await startGame();

                expect(isDiceRollActive(game)).toBe(true, 'Expected dice roll prompt to be active after startGameAsync()');

                const players = game.getPlayers();
                for (const player of players) {
                    const prompt = player.currentPrompt();
                    expect(prompt.promptTitle).toBe(
                        'Roll for First Player',
                        `Expected ${player.name} to have the dice roll prompt`
                    );
                }
            });

            it('should show "You won the dice roll" ChooseModal after dice resolution', async function () {
                const { game } = await startGame();

                skipDiceRoll(game);

                expect(isDiceRollActive(game)).toBe(false, 'Dice roll should be done');

                // Exactly one player should have the ChooseModal with the dice-win title
                const chooserPlayers = game.getPlayers().filter((p: any) => {
                    const prompt = p.currentPrompt();
                    return prompt && prompt.menuTitle === 'You won the dice roll. Choose the player to start:';
                });
                expect(chooserPlayers.length).toBe(1, 'Exactly one player should be prompted to choose first player after the dice roll');
            });
        });
    });
});

// ─── Block B: preselectedFirstPlayerId set ────────────────────────────────────
describe('ChooseFirstPlayer — with preselectedFirstPlayerId set (Bo3 game 2/3 transition)', function () {
    integration(function (contextRef) {
        // player1's ID in the integration helper is '111'
        contextRef.gameFlowWrapperOptions = { preselectedFirstPlayerId: '111' };

        async function startGame() {
            const { deckBuilder } = contextRef.internalClasses;
            const { game, player1Object: player1, player2Object: player2, startGameAsync } = contextRef.context;
            const [deck1] = deckBuilder.customDeck(1, {}, 'setup');
            const [deck2] = deckBuilder.customDeck(2, {}, 'setup');
            game.selectDeck(player1.id, deck1);
            game.selectDeck(player2.id, deck2);
            await startGameAsync();
            return { game, player1, player2 };
        }

        describe('no dice roll', function () {
            it('should NOT show the dice roll prompt when preselectedFirstPlayerId is set', async function () {
                const { game } = await startGame();

                expect(isDiceRollActive(game)).toBe(false, 'Dice roll should be skipped when preselectedFirstPlayerId is set');
            });

            it('should show "You lost the previous game" ChooseModal to the preselected player (player1)', async function () {
                const { game, player1 } = await startGame();

                const prompt = player1.currentPrompt();
                expect(prompt.menuTitle).toBe(
                    'You lost the previous game. Choose the player to start:',
                    'Expected preselected player (player1) to see the "You lost the previous game" prompt'
                );
            });

            it('preselected player choosing "Yourself" should make them the first player', async function () {
                const { game, player1 } = await startGame();

                const prompt = player1.currentPrompt();
                const yourselfButton = prompt.buttons.find((b: any) => b.text.toLowerCase() === 'yourself');
                expect(yourselfButton).toBeDefined('Expected "Yourself" button on the preselected player\'s prompt');

                game.menuButton(player1.id, yourselfButton.arg, yourselfButton.uuid, yourselfButton.command || 'menuButton');
                game.continue();

                expect(game.initialFirstPlayer?.id).toBe(player1.id, 'initialFirstPlayer should be player1 after choosing "Yourself"');
            });

            it('preselected player choosing "Opponent" should make the opponent the first player', async function () {
                const { game, player1, player2 } = await startGame();

                const prompt = player1.currentPrompt();
                const opponentButton = prompt.buttons.find((b: any) => b.text.toLowerCase() === 'opponent');
                expect(opponentButton).toBeDefined('Expected "Opponent" button on the preselected player\'s prompt');

                game.menuButton(player1.id, opponentButton.arg, opponentButton.uuid, opponentButton.command || 'menuButton');
                game.continue();

                expect(game.initialFirstPlayer?.id).toBe(player2.id, 'initialFirstPlayer should be player2 after choosing "Opponent"');
            });
        });
    });
});
