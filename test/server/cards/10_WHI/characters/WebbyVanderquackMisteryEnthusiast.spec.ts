describe('Webby Vanderquack Mystery Enthusiast', function() {
    integration(function(contextRef) {
        describe('Webby Vanderquack Mystery Enthusiast\'s ability [CONTAGIOUS ENERGY] When you play this character, chosen character gets +1 <STRENGTH> this turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['webby vanderquack_mystery enthusiast']
                    },
                    player2: {
                        character: ['doc_bold knight']
                    }
                });
            });

            it('should give the chosen character +1 strength for the rest of the turn', function () {
                const { context } = contextRef;

                const initialElsaStrength = context.elsaSnowQueen.getStrength();

                // Play Webby
                context.player1.clickCard(context.webbyVanderquackMysteryEnthusiast);
                context.player1.clickPrompt('Play Webby Vanderquack');

                // Should be able to target any character in play (both players, including Webby herself)
                expect(context.player1).toBeAbleToSelectExactly([
                    context.elsaSnowQueen,
                    context.docBoldKnight,
                    context.webbyVanderquackMysteryEnthusiast
                ]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Elsa should have +1 strength for this turn
                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength + 1);

                // Next turn the bonus should fall off
                context.player1.passAction();
                expect(context.elsaSnowQueen.getStrength()).toBe(initialElsaStrength);
            });
        });

        describe('Webby Vanderquack Mystery Enthusiast targeting an opposing character', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['basil_practiced detective'],
                        hand: ['webby vanderquack_mystery enthusiast']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should allow choosing an opposing character and grant them +1 strength for the turn', function () {
                const { context } = contextRef;

                const initialPeteStrength = context.peteGamesReferee.getStrength();

                // Play Webby
                context.player1.clickCard(context.webbyVanderquackMysteryEnthusiast);
                context.player1.clickPrompt('Play Webby Vanderquack');

                // Should be able to target both players' characters, including Webby
                expect(context.player1).toBeAbleToSelectExactly([
                    context.basilPracticedDetective,
                    context.peteGamesReferee,
                    context.webbyVanderquackMysteryEnthusiast
                ]);
                context.player1.clickCard(context.peteGamesReferee);

                // Pete should have +1 strength for this turn
                expect(context.peteGamesReferee.getStrength()).toBe(initialPeteStrength + 1);

                // Bonus should expire after the turn
                context.player1.passAction();
                expect(context.peteGamesReferee.getStrength()).toBe(initialPeteStrength);
            });
        });
    });
});
