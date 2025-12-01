describe('Goliath Clan Leader', function() {
    integration(function(contextRef) {
        describe('Goliath\'s [DUSK TO DAWN] ability - At the end of each player\'s turn, adjust hand size to 2 cards', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['goliath_clan leader'],
                        hand: ['elsa_snow queen', 'basil_practiced detective', 'doc_bold knight', 'pete_games referee'],
                        deck: ['captain hook_forceful duelist', 'genie_wish fulfilled']
                    },
                    player2: {
                        hand: [],
                        deck: ['belle_accomplished mystic', 'hades_infernal schemer', 'elsa_spirit of winter']
                    }
                });
            });

            it('should make player with more than 2 cards discard down to 2 at end of turn and player with fewer than 2 cards draw up to 2 at end of turn', function () {
                const { context } = contextRef;

                expect(context.goliathClanLeader).toBeInZone('character');
                expect(context.player1.hand.length).toBe(4);

                // Pass turn - DUSK TO DAWN should trigger
                context.player1.passAction();

                // Player 1 should be prompted to discard down to 2 cards
                expect(context.player1).toHavePrompt('Choose 2 cards to discard for Goliath Clan Leader\'s effect');

                // Select 2 cards to discard
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Done');

                // Player 1 should now have 2 cards in hand
                expect(context.player1.hand.length).toBe(2);
                expect(context.player1.hand).toEqual([context.docBoldKnight, context.peteGamesReferee]);

                expect(context.player2).toBeActivePlayer();
                expect(context.player2.hand.length).toBe(1);
                context.player2.passAction();
                expect(context.player2.hand.length).toBe(2);
            });

            it('should not trigger for player with exactly 2 cards in hand', function () {
                const { context } = contextRef;

                // Player 1 starts with 4 cards
                context.player1.passAction();

                // Discard down to 2
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.basilPracticedDetective);
                context.player1.clickPrompt('Done');

                expect(context.player1.hand.length).toBe(2);

                // Player 2's turn (draws up to 2)
                context.player2.passAction();

                // Back to player 1's turn - player 1 already has 2 cards, so no effect
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Ink');
                context.player1.passAction();

                // Should still have 2 cards (no discard or draw prompt)
                expect(context.player1.hand.length).toBe(2);
            });
        });

        describe('Goliath\'s [STONE BY DAY] ability - Can\'t ready if you have 3+ cards in hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['belle_accomplished mystic']
                    },
                    player2: {
                        character: [{ card: 'goliath_clan leader', exerted: true }],
                        hand: ['elsa_snow queen', 'basil_practiced detective', 'pete_games referee'],
                        deck: ['doc_bold knight', 'captain hook_forceful duelist']
                    },
                });
            });

            it('should not ready when player has 3 or more cards in hand and ready if player has 2 or fewer cards in hand', function () {
                const { context } = contextRef;

                // Pass to next turn
                context.player1.passAction();

                expect(context.goliathClanLeader.exerted).toBe(true);
                expect(context.player2.hand.length).toBe(4);

                context.player2.passAction();
                // Discard down to 2
                context.player2.clickCard(context.elsaSnowQueen);
                context.player2.clickCard(context.basilPracticedDetective);
                context.player2.clickPrompt('Done');

                expect(context.player2.hand.length).toBe(2);

                context.player1.passAction();
                expect(context.goliathClanLeader.exerted).toBe(true);
            });
        });
    });
});

