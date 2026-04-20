describe('Tod Nimble Fox', function () {
    integration(function (contextRef) {
        describe('[Evasive] - can only be challenged by characters with Evasive', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'tod_nimble fox', exerted: true }]
                    },
                    player2: {
                        // Pete has no Evasive — cannot challenge Tod
                        character: ['pete_games referee']
                    }
                });
            });

            it('should not be challengeable by a non-Evasive character', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.clickCard(context.peteGamesReferee);

                // Pete has no Evasive — Tod (the only exerted opponent) cannot be challenged
                // so Challenge option is not even offered
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('[Evasive] - can be challenged by an Evasive character', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'tod_nimble fox', exerted: true }]
                    },
                    player2: {
                        // Pegasus has Evasive — can challenge Tod
                        character: ['pegasus_gift for hercules']
                    }
                });
            });

            it('should be challengeable by an Evasive character', function () {
                const { context } = contextRef;

                context.player1.passAction();
                context.player2.clickCard(context.pegasusGiftForHercules);
                expect(context.player2).toHaveEnabledPromptButton('Challenge');
                context.player2.clickPrompt('Challenge');

                expect(context.player2).toBeAbleToSelect(context.todNimbleFox);
            });
        });
    });
});
