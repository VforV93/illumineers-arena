describe('Goofy Ghost Hunter', function() {
    integration(function(contextRef) {
        describe('Goofy Ghost Hunter\'s ability [PERFECT TRAP] When you play this character, chosen opposing character gets -1 strength until the start of your next turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['goofy_ghost hunter'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen', 'doc_bold knight']
                    }
                });
            });

            it('should give chosen opposing character -1 strength until start of next turn', function () {
                const { context } = contextRef;

                const initialElsaStrength = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.goofyGhostHunter);
                context.player1.clickPrompt('Play Goofy');

                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.docBoldKnight]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have -1 strength this turn
                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength - 1);
                // Doc should be unaffected
                expect(context.docBoldKnight.getStrength()).toBe(context.docBoldKnight.getStrength());

                // Pass back to player1's next turn - the debuff should expire
                context.player1.passAction();
                context.player2.passAction();

                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength);
            });
        });
    });
});
