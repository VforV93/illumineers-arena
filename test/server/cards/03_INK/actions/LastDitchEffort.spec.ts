describe('Last-Ditch Effort', function () {
    integration(function (contextRef) {
        describe('Exert chosen opposing character. Then chosen character of yours gains Challenger +2 this turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['last-ditch effort'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['yzma_scary beyond all reason']
                    }
                });
            });

            it('should exert opponent character then grant own character Challenger +2', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.lastditchEffort);
                context.player1.clickPrompt('Play Last-Ditch Effort');

                // First: choose opposing character to exert
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);

                expect(context.yzmaScaryBeyondAllReason.exerted).toBeTrue();

                // Then: choose own character to gain Challenger +2
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBeTrue();
                expect(context.elsaSnowQueen.getNumericKeywordTotal('challenger')).toBe(2);
            });

            it('should remove Challenger +2 at end of turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.lastditchEffort);
                context.player1.clickPrompt('Play Last-Ditch Effort');
                context.player1.clickCard(context.yzmaScaryBeyondAllReason);
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBeTrue();

                context.player1.passAction();

                // Challenger +2 expires at end of turn
                expect(context.elsaSnowQueen.hasSomeKeyword('challenger')).toBeFalse();
            });
        });
    });
});
