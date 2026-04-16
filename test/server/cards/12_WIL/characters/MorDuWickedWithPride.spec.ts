describe('Mor\'du Wicked With Pride', function () {
    integration(function (contextRef) {
        // =====================================================================
        // [Rush] — can challenge the turn it is played
        // =====================================================================
        describe('[Rush] - can challenge an exerted opposing character the turn it is played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mor\'du_wicked with pride'],
                        inkwell: 2
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should allow Mor\'du to challenge immediately after being played', function () {
                const { context } = contextRef;

                // Play Mor'du from hand
                context.player1.clickCard(context.morduWickedWithPride);
                context.player1.clickPrompt('Play Mor\'du');

                expect(context.morduWickedWithPride).toBeInZone('character');

                // Mor'du should be able to challenge right away (Rush keyword)
                context.player1.clickCard(context.morduWickedWithPride);
                expect(context.player1).toHaveEnabledPromptButton('Challenge');
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Mor'du (S:3) vs Pete (W:3) — Pete is exactly banished (damage >= willpower)
                expect(context.peteGamesReferee).toBeInZone('discard');
            });
        });

        describe('[Rush] - can challenge on the turn played, Mor\'du takes damage in return', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['mor\'du_wicked with pride'],
                        inkwell: 2
                    },
                    player2: {
                        character: [{ card: 'elsa_snow queen', exerted: true }]
                    }
                });
            });

            it('should deal and receive challenge damage immediately after being played', function () {
                const { context } = contextRef;

                // Play Mor'du and immediately challenge
                context.player1.clickCard(context.morduWickedWithPride);
                context.player1.clickPrompt('Play Mor\'du');

                context.player1.clickCard(context.morduWickedWithPride);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.elsaSnowQueen);

                // Mor'du (S:3, W:2) vs Elsa (S:2, W:3)
                // Elsa takes 3 damage (3 >= 3 WP) — banished
                // Mor'du takes 2 damage (2 >= 2 WP) — also banished
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.morduWickedWithPride).toBeInZone('discard');
            });
        });
    });
});
