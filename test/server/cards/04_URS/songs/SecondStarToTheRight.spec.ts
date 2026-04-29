describe('Second Star to the Right', function () {
    integration(function (contextRef) {
        describe('Chosen player draws 5 cards', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['second star to the right'],
                        deck: ['elsa_snow queen', 'pete_born to cheat', 'doc_bold knight', 'yzma_scary beyond all reason', 'dragon fire'],
                        inkwell: 10
                    },
                    player2: {
                        deck: ['elsa_snow queen', 'pete_born to cheat', 'doc_bold knight', 'yzma_scary beyond all reason', 'dragon fire']
                    }
                });
            });

            it('should allow choosing self to draw 5 cards', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.secondStarToTheRight);
                context.player1.clickPrompt('Play Second Star to the Right');

                context.player1.clickPrompt('You Draw');

                // Player1 draws 5 cards (net: -1 played +5 drawn = +4)
                expect(context.player1.hand.length).toBe(initialHandSize + 4);
            });

            it('should allow choosing opponent to draw 5 cards', function () {
                const { context } = contextRef;

                const opponentHandSize = context.player2.hand.length;

                context.player1.clickCard(context.secondStarToTheRight);
                context.player1.clickPrompt('Play Second Star to the Right');

                context.player1.clickPrompt('Opponent Draw');

                expect(context.player2.hand.length).toBe(opponentHandSize + 5);
            });
        });
    });
});
