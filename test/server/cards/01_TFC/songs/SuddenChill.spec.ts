describe('Sudden Chill', function () {
    integration(function (contextRef) {
        describe('Each opponent chooses and discards a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['sudden chill'],
                        inkwell: 3
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'pete_born to cheat']
                    }
                });
            });

            it('should have opponent choose and discard a card', function () {
                const { context } = contextRef;

                const opponentHandSizeBefore = context.player2.hand.length;

                context.player1.clickCard(context.suddenChill);
                context.player1.clickPrompt('Play Sudden Chill');

                // Opponent chooses which card to discard
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.player2.hand.length).toBe(opponentHandSizeBefore - 1);
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.peteBornToCheat).toBeInZone('hand');
            });
        });
    });
});
