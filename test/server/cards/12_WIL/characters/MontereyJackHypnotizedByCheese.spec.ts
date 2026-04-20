describe('Monterey Jack Hypnotized By Cheese', function () {
    integration(function (contextRef) {
        describe('[Break the Trance] - cannot quest without a 4+ willpower character in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'monterey jack_hypnotized by cheese',
                            'zeus_mr. lightning bolts'  // 5 willpower — qualifies
                        ],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should be able to quest when a 4+ willpower character is in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.montereyJackHypnotizedByCheese);
                expect(context.player1).toHaveEnabledPromptButton('Quest');
            });
        });

        describe('[Break the Trance] - cannot quest when no 4+ willpower character in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'monterey jack_hypnotized by cheese',
                            'john smith_skillful explorer'  // 1 willpower — does not qualify
                        ],
                        inkwell: 5
                    },
                    player2: {
                        // exerted opponent so Monty is selectable (Challenge action available)
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should not be able to quest when no 4+ willpower character is in play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.montereyJackHypnotizedByCheese);
                expect(context.player1).not.toHaveEnabledPromptButton('Quest');
            });
        });
    });
});
