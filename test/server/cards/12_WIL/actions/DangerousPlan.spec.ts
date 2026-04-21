describe('Dangerous Plan', function () {
    integration(function (contextRef) {
        // =====================================================================
        // Draw 2, then discard 1 at random
        // =====================================================================
        describe('when played, draws 2 cards then discards 1 at random', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dangerous plan', 'elsa_snow queen'],
                        deck: ['doc_bold knight', 'pete_games referee', 'stitch_carefree surfer'],
                        inkwell: 2,
                    },
                    player2: {},
                });
            });

            it('should result in the same hand size after drawing 2 and discarding 1 at random', function () {
                const { context } = contextRef;

                // Start: hand has 2 cards (dangerous plan + elsa)
                expect(context.player1.hand.length).toBe(2);

                context.player1.clickCard(context.dangerousPlan);
                context.player1.clickPrompt('Play Dangerous Plan');

                // Net effect: -1 (played) + 2 (drew) - 1 (random discard) = 0 change
                expect(context.player1.hand.length).toBe(2);

                // Dangerous Plan itself goes to discard
                expect(context.dangerousPlan).toBeInZone('discard');
            });

            it('should draw 2 cards from the deck', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.dangerousPlan);
                context.player1.clickPrompt('Play Dangerous Plan');

                // 2 cards removed from deck, 1 of the drawn cards was randomly discarded
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);
            });
        });
    });
});
