describe('Bashful Riding the Rails', function () {
    integration(function (contextRef) {
        describe('[Evasive] - only Evasive characters can challenge Bashful', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'bashful_riding the rails', exerted: true }]
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should have the Evasive keyword', function () {
                const { context } = contextRef;
                expect(context.bashfulRidingTheRails.hasSomeKeyword('evasive')).toBeTrue();
            });

            it('should not allow a non-Evasive character to challenge', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });
        });
    });
});
