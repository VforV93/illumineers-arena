describe('Inscrutable Map', function() {
    integration(function(contextRef) {
        describe('Inscrutable Map\'s ability [BACKTRACK] Exert + 1 ink: chosen opposing character gets -1 strength until start of your next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['inscrutable map'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'doc_bold knight']
                    }
                });
            });

            it('should give chosen opposing character -1 strength until start of next turn', function () {
                const { context } = contextRef;

                const elsaStrengthBefore = context.elsaSnowQueen.getStrength();
                const initialInkExerted = context.player1.exertedInkCount;

                context.player1.clickCard(context.inscrutableMap);
                expect(context.player1).toHaveEnabledPromptButton('[BACKTRACK] <EXERT>, 1 <INK_COST> — Chosen opposing character gets -1 <STRENGTH> until the start of your next turn.');
                context.player1.clickPrompt('[BACKTRACK] <EXERT>, 1 <INK_COST> — Chosen opposing character gets -1 <STRENGTH> until the start of your next turn.');

                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have -1 strength
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore - 1);
                // 1 ink should be spent
                expect(context.player1.exertedInkCount).toBe(initialInkExerted + 1);
                // Item should be exerted
                expect(context.inscrutableMap.exerted).toBeTrue();

                // Pass both turns - effect should expire on start of player 1's next turn
                context.player1.passAction();
                context.player2.passAction();

                // At start of player 1's next turn, strength should return to normal
                expect(context.elsaSnowQueen.getStrength()).toBe(elsaStrengthBefore);
            });
        });
    });
});
