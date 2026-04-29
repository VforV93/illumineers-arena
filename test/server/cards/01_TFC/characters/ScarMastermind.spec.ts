describe('Scar Mastermind', function () {
    integration(function (contextRef) {
        describe('[I AM THE KING] when played, chosen opposing character gets -5 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['scar_mastermind'],
                        inkwell: 6
                    },
                    player2: {
                        character: ['pete_games referee', 'elsa_snow queen']
                    }
                });
            });

            it('should reduce chosen opposing character strength by 5 when Scar is played', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.scarMastermind);
                context.player1.clickPrompt('Play Scar');
                context.player1.clickCard(context.peteGamesReferee);

                // 3 base - 5 = -2, clamped to 0
                expect(context.peteGamesReferee.getStrength()).toBe(0);
                expect(context.scarMastermind).toBeInZone('character');
            });

            it('should only allow targeting opposing characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.scarMastermind);
                context.player1.clickPrompt('Play Scar');

                expect(context.player1).toBeAbleToSelectExactly([context.peteGamesReferee, context.elsaSnowQueen]);
            });

            it('should restore strength at end of turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.scarMastermind);
                context.player1.clickPrompt('Play Scar');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });
        });
    });
});
