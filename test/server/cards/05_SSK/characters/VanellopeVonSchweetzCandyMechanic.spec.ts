describe('Vanellope Von Schweetz Candy Mechanic', function () {
    integration(function (contextRef) {
        describe('[YOU\'VE GOT TO PAY TO PLAY] Whenever this character quests, chosen opposing character gets -1 Strength until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['vanellope von schweetz_candy mechanic']
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should reduce chosen opposing character strength by 1 when questing', function () {
                const { context } = contextRef;

                const initialStrength = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.vanellopeVonSchweetzCandyMechanic);
                context.player1.clickPrompt('Quest');

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 1);
            });

            it('should restore strength at start of next turn', function () {
                const { context } = contextRef;

                const initialStrength = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.vanellopeVonSchweetzCandyMechanic);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength - 1);

                context.player1.passAction();
                context.player2.passAction();

                // After player1's next ready step, the effect expires
                expect(context.elsaSnowQueen.getStrength()).toBe(initialStrength);
            });
        });
    });
});
