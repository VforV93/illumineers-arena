describe('Simba Adventurous Successor', function () {
    integration(function (contextRef) {
        describe('[I LAUGH IN THE FACE OF DANGER] When you play this character, chosen character gets +2 Strength this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['simba_adventurous successor'],
                        character: ['elsa_snow queen'],
                        inkwell: 2
                    },
                    player2: {}
                });
            });

            it('should give chosen character +2 strength this turn', function () {
                const { context } = contextRef;

                const baseStrength = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.simbaAdventurousSuccessor);
                context.player1.clickPrompt('Play Simba');

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength + 2);

                // Strength returns to base at end of turn
                context.player1.passAction();
                expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength);
            });
        });
    });
});
