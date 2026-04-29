describe('Launch', function () {
    integration(function (contextRef) {
        describe('Launch - Banish chosen item of yours to deal 5 damage to chosen character', function () {
            describe('when player has an item to banish', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['launch'],
                            item: ['plasma blaster'],
                            inkwell: 3
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should banish the chosen item and deal 5 damage to chosen character', function () {
                    const { context } = contextRef;

                    expect(context.peteGamesReferee.damage).toBe(0);

                    context.player1.clickCard(context.launch);
                    context.player1.clickPrompt('Play Launch');

                    // Select item to banish as cost
                    context.player1.clickCard(context.plasmaBlaster);

                    // Select character to deal 5 damage to
                    context.player1.clickCard(context.peteGamesReferee);

                    // Pete W:4 banished by 5 damage
                    expect(context.peteGamesReferee).toBeInZone('discard');
                    expect(context.plasmaBlaster).toBeInZone('discard');
                    expect(context.launch).toBeInZone('discard');
                });
            });
        });
    });
});
