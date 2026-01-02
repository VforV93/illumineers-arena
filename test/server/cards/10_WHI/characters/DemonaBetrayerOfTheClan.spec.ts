describe('Demona Betrayer of the Clan', function() {
    integration(function(contextRef) {
        describe('Demona\'s [STONE BY DAY] ability - Can\'t ready if you have 3+ cards in hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['belle_accomplished mystic']
                    },
                    player2: {
                        character: [{ card: 'demona_betrayer of the clan', exerted: true }],
                        hand: ['elsa_snow queen', 'basil_practiced detective', 'pete_games referee'],
                        deck: ['doc_bold knight', 'captain hook_forceful duelist']
                    }
                });
            });

            it('should not ready when player has 3 or more cards in hand', function () {
                const { context } = contextRef;

                // Player 2 has 3 cards in hand initially
                expect(context.player2.hand.length).toBe(3);
                expect(context.demonaBetrayerOfTheClan.exerted).toBe(true);

                // Pass to player 2's turn
                context.player1.passAction();

                // At start of turn, player 2 draws a card (now has 4)
                expect(context.player2.hand.length).toBe(4);

                // Pass player 2's turn
                context.player2.passAction();

                // Pass player 1's turn
                context.player1.passAction();

                // At start of player 2's next turn, Demona should still be exerted (can't ready with 3+ cards)
                // Player has 5 cards after drawing at start of turn
                expect(context.player2.hand.length).toBe(5);
                expect(context.demonaBetrayerOfTheClan.exerted).toBe(true);
            });
        });

        describe('Demona\'s [STONE BY DAY] ability - Testing with fewer than 3 cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_practiced detective']
                    },
                    player2: {
                        character: [{ card: 'demona_betrayer of the clan', exerted: true }],
                        hand: [],
                        deck: ['elsa_snow queen']
                    }
                });
            });

            it('should ready when player has fewer than 3 cards in hand', function () {
                const { context } = contextRef;

                // Player 2 has 0 cards in hand initially
                expect(context.player2.hand.length).toBe(0);
                expect(context.demonaBetrayerOfTheClan.exerted).toBe(true);

                // Pass to player 2's turn (player 2 will draw and have 1 card)
                context.player1.passAction();

                // Player 2 draws at start of turn (now has 1 card)
                expect(context.player2.hand.length).toBe(1);

                // Pass turn
                context.player2.passAction();

                // Pass player 1's turn (going to player 2's next turn)
                context.player1.passAction();

                // At start of player 2's turn, deck is empty so no draw
                // Player has 1 card, so Demona should ready
                expect(context.player2.hand.length).toBe(1);
                expect(context.demonaBetrayerOfTheClan.exerted).toBe(false);
            });
        });
    });
});

