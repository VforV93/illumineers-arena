describe('King of Hearts Monarch of Wonderland', function () {
    integration(function (contextRef) {
        describe('[PLEASING THE QUEEN] <EXERT> — Chosen exerted character can\'t ready at the start of their next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['king of hearts_monarch of wonderland'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should prevent chosen exerted character from readying at the start of their next turn', function () {
                const { context } = contextRef;

                // Exert King of Hearts and target the exerted Elsa
                context.player1.clickCard(context.kingOfHeartsMonarchOfWonderland);
                context.player1.clickPrompt('[PLEASING THE QUEEN] <EXERT> — Chosen exerted character can\'t ready at the start of their next turn.');
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Pass turns so player2's ready step occurs
                context.player1.passAction();
                context.player2.passAction();

                // Elsa should still be exerted (blocked from readying)
                expect(context.elsaSnowQueen.exerted).toBe(true);
            });

            it('should only allow targeting exerted characters', function () {
                const { context } = contextRef;

                // Player 2 has an exerted character — King of Hearts should only select exerted chars
                expect(context.elsaSnowQueen.exerted).toBe(true);

                context.player1.clickCard(context.kingOfHeartsMonarchOfWonderland);
                context.player1.clickPrompt('[PLEASING THE QUEEN] <EXERT> — Chosen exerted character can\'t ready at the start of their next turn.');
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen]);
            });
        });
    });
});
