describe('Ranger Team-Up', function () {
    integration(function (contextRef) {
        describe('chosen character gets +{S} equal to their {W} this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ranger team-up'],
                        inkwell: 5
                    },
                    player2: {
                        // Pete: S=3, W=3
                        character: ['pete_games referee']
                    }
                });
            });

            it('should give chosen character +S equal to their W this turn', function () {
                const { context } = contextRef;

                const peteBaseStrength = context.peteGamesReferee.getStrength();  // 3

                context.player1.clickCard(context.rangerTeamup);
                context.player1.clickPrompt('Play Ranger Team-Up');

                // Target Pete (W=3) — he should get +3 strength
                context.player1.clickCard(context.peteGamesReferee);

                // Pete: S=3 + W=3 = 6
                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength + peteBaseStrength);
            });

            it('should revert to base strength at the start of the next turn', function () {
                const { context } = contextRef;

                const peteBaseStrength = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.rangerTeamup);
                context.player1.clickPrompt('Play Ranger Team-Up');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength + peteBaseStrength);

                // Pass both players — start of player1's next turn
                context.player1.passAction();
                context.player2.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(peteBaseStrength);
            });
        });

        describe('can target any character (own or opponent)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['ranger team-up'],
                        // Doc: S=1, W=3
                        character: ['doc_bold knight'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should also boost own characters', function () {
                const { context } = contextRef;

                const docBaseStrength = context.docBoldKnight.getStrength();  // 1

                context.player1.clickCard(context.rangerTeamup);
                context.player1.clickPrompt('Play Ranger Team-Up');

                context.player1.clickCard(context.docBoldKnight);

                // Doc: S=1 + W=3 = 4
                expect(context.docBoldKnight.getStrength()).toBe(docBaseStrength + 3);
            });
        });
    });
});
