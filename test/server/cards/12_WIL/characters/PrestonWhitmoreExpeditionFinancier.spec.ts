describe('Preston Whitmore Expedition Financier', function () {
    integration(function (contextRef) {
        describe('[Price of Progress] - mills top 2 when played (triggered)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['preston whitmore_expedition financier'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should put the top 2 cards of the deck into discard when triggered', function () {
                const { context } = contextRef;

                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.prestonWhitmoreExpeditionFinancier);
                context.player1.clickPrompt('Play Preston Whitmore');

                // Optional ability — choose to trigger
                context.player1.clickPrompt('Trigger');

                expect(context.player1.deck.length).toBe(deckSizeBefore - 2);
                expect(context.player1.discard.length).toBeGreaterThanOrEqual(2);
            });
        });

        describe('[Price of Progress] - can pass the optional mill', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['preston whitmore_expedition financier'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should not mill when player passes the optional ability', function () {
                const { context } = contextRef;

                const deckSizeBefore = context.player1.deck.length;

                context.player1.clickCard(context.prestonWhitmoreExpeditionFinancier);
                context.player1.clickPrompt('Play Preston Whitmore');

                // Pass the optional
                context.player1.clickPrompt('Pass');

                expect(context.player1.deck.length).toBe(deckSizeBefore);
            });
        });
    });
});
