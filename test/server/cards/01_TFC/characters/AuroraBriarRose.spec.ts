describe('Aurora Briar Rose', function () {
    integration(function (contextRef) {
        describe('[GIFT OF KINDNESS] when played, chosen character gets -2 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['aurora_briar rose'],
                        inkwell: 4
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should reduce chosen character strength by 2 when Aurora is played', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.auroraBriarRose);
                context.player1.clickPrompt('Play Aurora');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
                expect(context.auroraBriarRose).toBeInZone('character');
            });

            it('should restore strength at end of turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.auroraBriarRose);
                context.player1.clickPrompt('Play Aurora');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });

            it('should allow targeting any character in play including Aurora herself', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.auroraBriarRose);
                context.player1.clickPrompt('Play Aurora');

                expect(context.player1).toBeAbleToSelectExactly([context.auroraBriarRose, context.peteGamesReferee]);
            });
        });
    });
});
