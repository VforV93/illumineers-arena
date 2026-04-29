describe('Strike a Good Match', function () {
    integration(function (contextRef) {
        describe('Draw 2 cards, then choose and discard a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['strike a good match'],
                        deck: ['elsa_snow queen', 'pete_born to cheat', 'doc_bold knight'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should draw 2 cards then discard 1 chosen card', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.strikeAGoodMatch);
                context.player1.clickPrompt('Play Strike a Good Match');

                // Drew 2 cards, now must discard 1
                expect(context.player1.hand.length).toBe(initialHandSize + 1); // -1 played +2 drawn = +1

                // Choose a card to discard
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.player1.hand.length).toBe(initialHandSize); // -1 from discard
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);
            });
        });
    });
});
