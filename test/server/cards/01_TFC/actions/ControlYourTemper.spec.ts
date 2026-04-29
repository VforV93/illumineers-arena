describe('Control Your Temper!', function () {
    integration(function (contextRef) {
        describe('[CONTROL YOUR TEMPER!] chosen character gets -2 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['control your temper!'],
                        inkwell: 1
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should reduce chosen character strength by 2 this turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.controlYourTemper);
                context.player1.clickPrompt('Play Control Your Temper!');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
                expect(context.controlYourTemper).toBeInZone('discard');
            });

            it('should restore strength at the end of the turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.controlYourTemper);
                context.player1.clickPrompt('Play Control Your Temper!');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);

                context.player1.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });

            it('should be able to target any character in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.controlYourTemper);
                context.player1.clickPrompt('Play Control Your Temper!');

                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee]);
            });
        });
    });
});
