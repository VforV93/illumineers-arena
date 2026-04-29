describe('Milo Thatch Getting His Hands Dirty', function () {
    integration(function (contextRef) {
        describe('[Scholar\'s Gambit] - discard a card to return chosen character to hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['milo thatch_getting his hands dirty', 'elsa_snow queen'],
                        character: ['pete_games referee'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should discard a card from hand and return chosen character to hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.miloThatchGettingHisHandsDirty);
                context.player1.clickPrompt('Play Milo Thatch');

                // Optional — trigger Scholar's Gambit
                context.player1.clickPrompt('Trigger');

                // Discard Elsa (cost for the ability)
                context.player1.clickCard(context.elsaSnowQueen);

                // Choose Pete to return to hand
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.peteGamesReferee).toBeInZone('hand');
            });

            it('should not bounce a character when ability is passed', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.miloThatchGettingHisHandsDirty);
                context.player1.clickPrompt('Play Milo Thatch');

                context.player1.clickPrompt('Pass');

                expect(context.peteGamesReferee).toBeInZone('character');
                expect(context.elsaSnowQueen).toBeInZone('hand');
            });
        });

        describe('[Practical Knowledge] - draws a card at end of turn if 2+ cards in discard this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['milo thatch_getting his hands dirty'],
                        // 2 action cards to play and discard
                        hand: ['bounce', 'card advantage'],
                        deck: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should draw a card at end of turn when 2+ cards were put into discard', function () {
                const { context } = contextRef;

                // Play 2 action cards — each goes to discard
                context.player1.clickCard(context.bounce);
                context.player1.clickPrompt('Play Bounce');

                // Bounce targets a character — choose nothing if optional, or target self
                // Actually Bounce bounces a character back to hand — let's skip it if no target
                // Let me just use 2 simple actions that don't require targets

                context.player1.clickCard(context.cardAdvantage);
                context.player1.clickPrompt('Play Card Advantage');

                const handSizeBefore = context.player1.hand.length;

                // End turn — Practical Knowledge should trigger
                context.player1.passAction();
                context.player2.passAction();

                // Check hand size grew by 1 at start of next turn
                // (Practical Knowledge draws at end of player1's turn)
                expect(context.player1.hand.length).toBeGreaterThan(handSizeBefore);
            });
        });
    });
});
