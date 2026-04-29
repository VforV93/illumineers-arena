describe('Hamish, Hubert & Harris Making Mischief', function () {
    integration(function (contextRef) {
        describe('[Stay Quiet] - may enter play exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['hamish, hubert & harris_making mischief'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should prompt to enter play exerted or ready', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.hamishHubertHarrisMakingMischief);
                context.player1.clickPrompt('Play Hamish, Hubert & Harris');

                expect(context.player1).toHaveEnabledPromptButtons(['Play Exerted', 'Play Ready']);
            });

            it('should enter play exerted when Play Exerted is chosen', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.hamishHubertHarrisMakingMischief);
                context.player1.clickPrompt('Play Hamish, Hubert & Harris');
                context.player1.clickPrompt('Play Exerted');

                expect(context.hamishHubertHarrisMakingMischief.exerted).toBeTrue();
            });
        });

        describe('[Clever Trap] - chosen opposing character can\'t ready at start of their next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'hamish, hubert & harris_making mischief', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should prevent chosen opposing character from readying at start of their next turn', function () {
                const { context } = contextRef;

                // End player1's turn — onRoundEnded fires, Hamish is exerted
                context.player1.passAction();

                // [Clever Trap] triggers — Pete is a legal target, target prompt shows directly
                context.player1.clickCard(context.peteGamesReferee);

                // Player2's turn starts — Pete can't ready (DoesNotReadyDuringRegroup)
                expect(context.peteGamesReferee.exerted).toBeTrue();
            });

            it('should not trap when Clever Trap is passed', function () {
                const { context } = contextRef;

                context.player1.passAction();

                // [Clever Trap] triggers — target prompt shows directly with Choose nothing option
                context.player1.clickPrompt('Choose nothing');

                // Pete can ready normally — no trap applied
                expect(context.peteGamesReferee.exerted).toBeFalse();
            });
        });

        describe('[Clever Trap] - does not trigger when Hamish is not exerted', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['hamish, hubert & harris_making mischief'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not trigger when Hamish is ready at end of turn', function () {
                const { context } = contextRef;

                // Hamish is not exerted — condition fails
                context.player1.passAction();

                // No trigger prompt for [Clever Trap]
                // Pete readies normally on player2's turn
                expect(context.peteGamesReferee.exerted).toBeFalse();
            });
        });
    });
});
