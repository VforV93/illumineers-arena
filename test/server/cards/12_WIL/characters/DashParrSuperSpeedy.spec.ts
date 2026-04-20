describe('Dash Parr Super Speedy', function () {
    integration(function (contextRef) {
        describe('[Rush] - can challenge the turn played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dash parr_super speedy'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should be able to challenge the turn it is played', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.dashParrSuperSpeedy);
                context.player1.clickPrompt('Play Dash Parr');

                // Rush — can challenge immediately
                context.player1.clickCard(context.dashParrSuperSpeedy);
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Dash S:6 vs Pete W:3 — Pete banished
                expect(context.peteGamesReferee).toBeInZone('discard');
            });
        });
    });
});
