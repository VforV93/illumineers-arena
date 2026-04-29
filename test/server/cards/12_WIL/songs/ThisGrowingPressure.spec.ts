describe('This Growing Pressure', function () {
    integration(function (contextRef) {
        describe('[chosen character can\'t challenge and must quest] - delayed effect on opponent\'s next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['this growing pressure'],
                        character: [{ card: 'elsa_snow queen', exerted: true }],
                        deck: ['elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should draw a card when the song resolves', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.thisGrowingPressure);
                context.player1.clickPrompt('Play This Growing Pressure');

                context.player1.clickPrompt('Draw a card');
                context.player1.clickPrompt('Chosen opposing character can\'t challenge and must quest during their next turn if able');
                context.player1.clickCard(context.peteGamesReferee);

                // Song goes to discard (-1), drew 1 card (+1) — net 0
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1);
                expect(context.thisGrowingPressure).toBeInZone('discard');
            });

            it('should prevent Pete from challenging on their owner\'s next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.thisGrowingPressure);
                context.player1.clickPrompt('Play This Growing Pressure');

                context.player1.clickPrompt('Chosen opposing character can\'t challenge and must quest during their next turn if able');
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Draw a card');

                // Pass player1's turn
                context.player1.passAction();

                // Player2's turn begins — delayed effect fires: Pete can't challenge
                context.player2.clickCard(context.peteGamesReferee);
                expect(context.player2).not.toHaveEnabledPromptButton('Challenge');
            });

            it('should allow Pete to pass without restriction on the turn after the restriction expires', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.thisGrowingPressure);
                context.player1.clickPrompt('Play This Growing Pressure');

                context.player1.clickPrompt('Chosen opposing character can\'t challenge and must quest during their next turn if able');
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Draw a card');

                context.player1.passAction();

                // Player2's turn — Pete has mustQuest; Pete must quest before passing
                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Quest');
                expect(context.peteGamesReferee.exerted).toBeTrue();
                context.player2.passAction();

                // Player1's next turn — pass
                context.player1.passAction();

                // Player2's second turn — Pete readied normally; restriction has expired
                expect(context.peteGamesReferee.exerted).toBeFalse();
                expect(context.player2).toHaveEnabledPromptButton('Pass');
                context.player2.passAction();
            });
        });

        describe('[singing the song] - can be sung by a character with cost 3 or more', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['this growing pressure'],
                        character: ['elsa_snow queen'],
                        deck: ['stitch_carefree surfer'],
                        inkwell: 0
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should allow a cost-3 character to sing the song for free', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.thisGrowingPressure);
                context.player1.clickPrompt('Play This Growing Pressure (Sing)');

                // Elsa (cost=3) is the singer
                context.player1.clickCard(context.elsaSnowQueen);

                context.player1.clickPrompt('Chosen opposing character can\'t challenge and must quest during their next turn if able');
                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Draw a card');

                // Elsa is now exerted
                expect(context.elsaSnowQueen.exerted).toBeTrue();
                expect(context.thisGrowingPressure).toBeInZone('discard');
            });
        });
    });
});
