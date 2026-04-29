describe('Ice Block', function () {
    integration(function (contextRef) {
        describe('[CHILLY LABOR] exert to give chosen character -1 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['ice block']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should reduce chosen character strength by 1 this turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.iceBlock);
                context.player1.clickPrompt('[CHILLY LABOR] <EXERT> — Chosen character gets -1 this turn.');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 1);
                expect(context.iceBlock.exerted).toBe(true);
            });

            it('should restore strength at end of turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.iceBlock);
                context.player1.clickPrompt('[CHILLY LABOR] <EXERT> — Chosen character gets -1 this turn.');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });

            it('should be usable on own characters too', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.iceBlock);
                context.player1.clickPrompt('[CHILLY LABOR] <EXERT> — Chosen character gets -1 this turn.');

                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
            });
        });
    });
});
