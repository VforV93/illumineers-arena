describe('Lady Tremaine Wicked Stepmother', function () {
    integration(function (contextRef) {
        describe('[DO IT AGAIN!] When played, you may return an action card from your discard to your hand', function () {
            describe('when there is an action in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lady tremaine_wicked stepmother'],
                            discard: ['be our guest'],
                            inkwell: 6
                        },
                        player2: {}
                    });
                });

                it('should return the action card to hand when selected', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.ladyTremaineWickedStepmother);
                    context.player1.clickPrompt('Play Lady Tremaine');

                    expect(context.player1).toBeAbleToSelect(context.beOurGuest);
                    context.player1.clickCard(context.beOurGuest);

                    expect(context.beOurGuest).toBeInZone('hand');
                    expect(context.ladyTremaineWickedStepmother).toBeInZone('character');
                });

                it('should allow skipping the ability by clicking Choose nothing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.ladyTremaineWickedStepmother);
                    context.player1.clickPrompt('Play Lady Tremaine');

                    context.player1.clickPrompt('Choose nothing');

                    expect(context.beOurGuest).toBeInZone('discard');
                    expect(context.ladyTremaineWickedStepmother).toBeInZone('character');
                });
            });

            describe('when there is no action in discard', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['lady tremaine_wicked stepmother'],
                            discard: ['pete_games referee'],
                            inkwell: 6
                        },
                        player2: {}
                    });
                });

                it('should not prompt for target when no action is in discard', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.ladyTremaineWickedStepmother);
                    context.player1.clickPrompt('Play Lady Tremaine');

                    expect(context.ladyTremaineWickedStepmother).toBeInZone('character');

                    expect(context.player1).not.toBeAbleToSelect(context.peteGamesReferee);
                });
            });
        });
    });
});
