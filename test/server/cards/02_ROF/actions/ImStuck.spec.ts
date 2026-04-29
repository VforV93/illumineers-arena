describe('I\'m Stuck!', function () {
    integration(function (contextRef) {
        describe('Chosen exerted character can\'t ready at the start of their next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['i\'m stuck!'],
                        inkwell: 3
                    },
                    player2: {
                        // Elsa exerted — required for I'm Stuck! to target her
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should prevent target from readying at the start of their next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.imStuck);
                context.player1.clickPrompt('Play I\'m Stuck!');
                context.player1.clickCard(context.elsaSnowQueen);

                // End player1's turn → player2's turn starts (Elsa should NOT ready)
                context.player1.passAction();

                // Player2's turn is now active — Elsa should still be exerted
                expect(context.elsaSnowQueen.exerted).toBeTrue();

                // End player2's turn (effect expires) → player1's next turn
                context.player2.passAction();
                // End player1's second turn → player2's second turn (Elsa should ready now)
                context.player1.passAction();

                // Player2's second turn: Elsa readies normally
                expect(context.elsaSnowQueen.exerted).toBeFalse();
            });

            it('should only target exerted characters', function () {
                const { context } = contextRef;

                // Play another exerted character to verify ready target is filtered
                context.player1.clickCard(context.imStuck);
                context.player1.clickPrompt('Play I\'m Stuck!');

                // Only exerted Elsa is selectable (not ready characters)
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
            });
        });
    });
});
