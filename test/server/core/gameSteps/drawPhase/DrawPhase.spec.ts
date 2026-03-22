describe('Draw Phase', function () {
    integration(function (contextRef) {
        describe('Deck-out loss condition', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        deck: []
                    },
                    player2: {
                        deck: ['captain hook_forceful duelist', 'doc_bold knight']
                    }
                });
            });

            it('should end the game with player2 as winner when player1 draws from an empty deck', function () {
                const { context } = contextRef;

                // player1 passes their action phase; player2's turn runs (ready/set/draw succeed normally)
                context.player1.passAction();
                // player2 passes their action phase; player1's new turn starts, draw phase runs on empty deck
                context.player2.passAction();

                expect(context.game.winnerNames).toContain('player2');
            });
        });

        describe('Normal draw continues the game', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        deck: ['captain hook_forceful duelist']
                    },
                    player2: {
                        deck: ['doc_bold knight']
                    }
                });
            });

            it('should draw a card normally and not end the game when deck has cards', function () {
                const { context } = contextRef;

                // player1 passes; player2's draw phase draws successfully
                context.player1.passAction();
                // player2 passes; player1's draw phase draws successfully
                context.player2.passAction();

                // Game should still be ongoing — no winner yet
                expect(context.game.winnerNames.length).toBe(0);

                // player1 drew their one card, so deck is now empty
                expect(context.player1Object.drawDeck.length).toBe(0);
            });
        });

        describe('Draw from a card effect during a turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['show me more!'],
                        inkwell: ['elsa_snow queen', 'basil_practiced detective'],
                        deck: []
                    },
                    player2: {
                        deck: [
                            'jasmine_queen of agrabah',
                            'fire the cannons!',
                            'smash'
                        ]
                    }
                });
            });

            it('should not end the game when a player draws from an empty deck outside the draw step', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.showMeMore);
                context.player1.clickPrompt('Play Show Me More!');

                expect(context.game.winnerNames.length).toBe(0);
                expect(context.player1Object.drawDeck.length).toBe(0);
            });
        });
    });
});
