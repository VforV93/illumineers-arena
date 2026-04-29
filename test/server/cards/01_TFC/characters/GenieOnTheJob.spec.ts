describe('Genie On The Job', function () {
    integration(function (contextRef) {
        describe('[DISAPPEAR] When you play this character, you may return chosen character to their player\'s hand', function () {
            describe('when characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['genie_on the job'],
                            character: ['elsa_snow queen'],
                            inkwell: 6
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should return own character to hand when selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.genieOnTheJob);
                    context.player1.clickPrompt('Play Genie');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    expect(context.genieOnTheJob).toBeInZone('character');
                });

                it('should return opponent\'s character to hand when selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.genieOnTheJob);
                    context.player1.clickPrompt('Play Genie');

                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee).toBeInZone('hand');
                    expect(context.genieOnTheJob).toBeInZone('character');
                });

                it('should do nothing when Choose nothing is chosen', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.genieOnTheJob);
                    context.player1.clickPrompt('Play Genie');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.elsaSnowQueen).toBeInZone('character');
                    expect(context.peteGamesReferee).toBeInZone('character');
                });
            });

            describe('when no characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['genie_on the job'],
                            inkwell: 6
                        },
                        player2: {}
                    });
                });

                it('should play Genie without prompting for a target', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.genieOnTheJob);
                    context.player1.clickPrompt('Play Genie');

                    expect(context.genieOnTheJob).toBeInZone('character');
                });
            });
        });
    });
});
