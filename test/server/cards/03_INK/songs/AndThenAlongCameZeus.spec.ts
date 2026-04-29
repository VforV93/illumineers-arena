describe('And Then Along Came Zeus', function () {
    integration(function (contextRef) {
        describe('And Then Along Came Zeus - Deal 5 damage to chosen character or location', function () {
            describe('when targeting a character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['and then along came zeus'],
                            inkwell: 4
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should deal 5 damage to the chosen character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.andThenAlongCameZeus);
                    context.player1.clickPrompt('Play And Then Along Came Zeus');
                    context.player1.clickCard(context.peteGamesReferee);

                    // Pete W:4 banished by 5 damage
                    expect(context.peteGamesReferee).toBeInZone('discard');
                    expect(context.andThenAlongCameZeus).toBeInZone('discard');
                });
            });

            describe('when targeting a location', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['and then along came zeus'],
                            inkwell: 4
                        },
                        player2: {
                            location: ['agrabah_marketplace']
                        }
                    });
                });

                it('should deal 5 damage to the chosen location', function () {
                    const { context } = contextRef;

                    expect(context.agrabahMarketplace.damage).toBe(0);

                    context.player1.clickCard(context.andThenAlongCameZeus);
                    context.player1.clickPrompt('Play And Then Along Came Zeus');
                    context.player1.clickCard(context.agrabahMarketplace);

                    expect(context.agrabahMarketplace).toBeInZone('discard');
                });
            });
        });
    });
});
