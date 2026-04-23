describe('Frozone Super Slick', function () {
    integration(function (contextRef) {
        describe('[Evasive] - only Evasive characters can challenge Frozone Super Slick', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'frozone_super slick', exerted: true }]
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should have the Evasive keyword', function () {
                const { context } = contextRef;
                expect(context.frozoneSuperSlick.hasSomeKeyword('evasive')).toBeTrue();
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
