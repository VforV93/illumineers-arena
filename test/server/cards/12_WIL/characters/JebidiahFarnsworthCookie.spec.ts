describe('Jebidiah Farnsworth Cookie', function () {
    integration(function (contextRef) {
        describe('[Evasive] - only Evasive characters can challenge Jebidiah', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'jebidiah farnsworth_cookie', exerted: true }]
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should have the Evasive keyword', function () {
                const { context } = contextRef;
                expect(context.jebidiahFarnsworthCookie.hasSomeKeyword('evasive')).toBeTrue();
            });

            it('should not allow a non-Evasive character to challenge', function () {
                const { context } = contextRef;

                context.player1.passAction();

                context.player2.clickCard(context.peteGamesReferee);
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });
        });

        describe('[Reckless] - cannot quest', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['jebidiah farnsworth_cookie']
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should have the Reckless keyword', function () {
                const { context } = contextRef;
                expect(context.jebidiahFarnsworthCookie.hasSomeKeyword('reckless')).toBeTrue();
            });

            it('should not be able to quest', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.jebidiahFarnsworthCookie);
                expect(context.player1).not.toHaveEnabledPromptButton('Quest');
            });
        });
    });
});
