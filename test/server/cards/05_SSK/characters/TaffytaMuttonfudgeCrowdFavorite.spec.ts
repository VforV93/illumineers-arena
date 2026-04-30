describe('Taffyta Muttonfudge Crowd Favorite', function () {
    integration(function (contextRef) {
        describe('[SHOWSTOPPER] When you play this character, if you have a location in play, each opponent loses 1 lore.', function () {
            describe('when player has a location in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['taffyta muttonfudge_crowd favorite'],
                            location: ['sherwood forest_outlaw hideaway'],
                            inkwell: 2
                        },
                        player2: { lore: 3 }
                    });
                });

                it('should cause opponent to lose 1 lore when location is in play', function () {
                    const { context } = contextRef;

                    const initialLore = context.player2.lore;

                    context.player1.clickCard(context.taffytaMuttonfudgeCrowdFavorite);
                    context.player1.clickPrompt('Play Taffyta Muttonfudge');

                    expect(context.player2.lore).toBe(initialLore - 1);
                });
            });

            describe('when player has no location in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['taffyta muttonfudge_crowd favorite'],
                            inkwell: 2
                        },
                        player2: {}
                    });
                });

                it('should not affect lore when no location is in play', function () {
                    const { context } = contextRef;

                    const initialLore = context.player2.lore;

                    context.player1.clickCard(context.taffytaMuttonfudgeCrowdFavorite);
                    context.player1.clickPrompt('Play Taffyta Muttonfudge');

                    expect(context.player2.lore).toBe(initialLore);
                });
            });
        });
    });
});
