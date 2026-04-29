describe('On Your Feet! Now!', function () {
    integration(function (contextRef) {
        describe('On Your Feet! Now! - Ready all your characters, deal 1 damage to each, prevent questing this turn', function () {
            describe('when player has multiple characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['on your feet! now!'],
                            character: [
                                { card: 'elsa_snow queen', exerted: true },
                                { card: 'pete_games referee', exerted: true }
                            ],
                            inkwell: 4
                        },
                        player2: {}
                    });
                });

                it('should ready all characters and deal 1 damage to each', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.exerted).toBe(true);
                    expect(context.peteGamesReferee.exerted).toBe(true);

                    context.player1.clickCard(context.onYourFeetNow);
                    context.player1.clickPrompt('Play On Your Feet! Now!');

                    expect(context.elsaSnowQueen.exerted).toBe(false);
                    expect(context.peteGamesReferee.exerted).toBe(false);
                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.peteGamesReferee.damage).toBe(1);
                    expect(context.onYourFeetNow).toBeInZone('discard');
                });

                it('should prevent readied characters from questing this turn', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.onYourFeetNow);
                    context.player1.clickPrompt('Play On Your Feet! Now!');

                    // Characters should be ready but cannot quest this turn
                    expect(context.elsaSnowQueen.exerted).toBe(false);

                    context.player1.clickCard(context.elsaSnowQueen);
                    expect(context.player1).not.toHaveEnabledPromptButton('Quest');
                });
            });

            describe('when player has no characters', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['on your feet! now!'],
                            inkwell: 4
                        },
                        player2: {}
                    });
                });

                it('should work without any characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.onYourFeetNow);
                    context.player1.clickPrompt('Play On Your Feet! Now!');

                    expect(context.onYourFeetNow).toBeInZone('discard');
                });
            });
        });
    });
});
