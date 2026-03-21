describe('Might Solve A Mystery', function() {
    integration(function(contextRef) {
        describe('Might Solve A Mystery - look at top 4 cards, take up to 1 character and up to 1 item, rest to bottom', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['might solve a mystery'],
                        deck: [
                            'elsa_snow queen',          // character
                            'inkrunner',                // item
                            'doc_bold knight',          // character
                            'junior woodchuck guidebook', // item
                            'stitch_carefree surfer'    // extra card below top 4
                        ],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should allow taking up to 1 character and up to 1 item from the top 4 cards', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.mightSolveAMystery);
                context.player1.clickPrompt('Play Might Solve A Mystery');

                // The prompt shows cards from the top 4 as display cards to select
                // Select Elsa (character) and Inkrunner (item)
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);
                context.player1.clickCardInDisplayCardPrompt(context.inkrunner);
                context.player1.clickPrompt('Done');
                context.player1.chooseCardOrder();

                // Both should be in hand
                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.inkrunner).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 2); // -1 played, +2 selected

                // Remaining 2 cards from top 4 should be at bottom of deck
                // Deck should be 5 - 4 looked at + 2 remaining from looked = 3 total
                expect(context.player1.deck.length).toBe(initialDeckSize - 4 + 2); // 3 remaining
            });

            it('should allow taking just 1 card or no cards', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.mightSolveAMystery);
                context.player1.clickPrompt('Play Might Solve A Mystery');

                // Select only 1 card (a character)
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);
                context.player1.clickPrompt('Done');
                context.player1.chooseCardOrder();

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
            });
        });
    });
});
