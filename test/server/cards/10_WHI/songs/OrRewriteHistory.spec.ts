describe('Or Rewrite History!', function() {
    integration(function(contextRef) {
        describe('Or Rewrite History! - return a character card from your discard to your hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['or rewrite history!'],
                        discard: ['elsa_snow queen', 'doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should return a chosen character from discard to hand', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.orRewriteHistory);
                context.player1.clickPrompt('Play Or Rewrite History!');

                // Both characters in discard should be selectable
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should be back in hand
                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1); // -1 played song, +1 returned
            });
        });

        describe('Or Rewrite History! - no characters in discard', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['or rewrite history!'],
                        discard: ['inkrunner'],  // only item, no character
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should resolve without prompting when no characters are in discard', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.orRewriteHistory);
                context.player1.clickPrompt('Play Or Rewrite History!');

                // No selection needed - song goes to discard
                expect(context.orRewriteHistory).toBeInZone('discard');
            });
        });
    });
});
