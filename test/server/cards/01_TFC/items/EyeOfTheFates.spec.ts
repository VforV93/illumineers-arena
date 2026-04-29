describe('Eye of the Fates', function () {
    integration(function (contextRef) {
        describe('[SEE THE FUTURE] exert to give chosen character +1 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['eye of the fates'],
                        character: ['elsa_snow queen']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give chosen character +1 strength this turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.eyeOfTheFates);
                context.player1.clickPrompt('[SEE THE FUTURE] <EXERT> — Chosen character gets +1 this turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 1);
                expect(context.eyeOfTheFates.exerted).toBe(true);
            });

            it('should restore strength at end of turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.elsaSnowQueen.getStrength();

                context.player1.clickCard(context.eyeOfTheFates);
                context.player1.clickPrompt('[SEE THE FUTURE] <EXERT> — Chosen character gets +1 this turn.');
                context.player1.clickCard(context.elsaSnowQueen);

                context.player1.passAction();

                expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore);
            });

            it('should be able to target opponent characters', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.eyeOfTheFates);
                context.player1.clickPrompt('[SEE THE FUTURE] <EXERT> — Chosen character gets +1 this turn.');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore + 1);
            });
        });
    });
});
