describe('Cruella De Vil Perfectly Wretched', function () {
    integration(function (contextRef) {
        describe('[OH, NO YOU DON\'T] whenever this character quests, chosen opposing character gets -2 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['cruella de vil_perfectly wretched']
                    },
                    player2: {
                        character: ['pete_games referee', 'elsa_snow queen']
                    }
                });
            });

            it('should reduce chosen opposing character strength by 2 when Cruella quests', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.cruellaDeVilPerfectlyWretched);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee, context.elsaSnowQueen]);
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
            });

            it('should only allow targeting opposing characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.cruellaDeVilPerfectlyWretched);
                context.player1.clickPrompt('Quest');

                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee, context.elsaSnowQueen]);
            });

            it('should restore strength at end of turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.cruellaDeVilPerfectlyWretched);
                context.player1.clickPrompt('Quest');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);

                context.player1.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });
        });
    });
});
