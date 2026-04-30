describe('Mickey Mouse Playful Sorcerer', function () {
    integration(function (contextRef) {
        describe('[SWEEP AWAY] When you play this character, deal damage to chosen character equal to the number of Broom characters you have in play', function () {
            describe('when 2 Broom characters are in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['mickey mouse_playful sorcerer'],
                            inkwell: 5,
                            character: ['magic broom_swift cleaner', 'magic broom_lively sweeper']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should deal 2 damage to chosen character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.mickeyMousePlayfulSorcerer);
                    context.player1.clickPrompt('Play Mickey Mouse');
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee.damage).toBe(2);
                    expect(context.mickeyMousePlayfulSorcerer).toBeInZone('character');
                });
            });

            describe('when 1 Broom character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['mickey mouse_playful sorcerer'],
                            inkwell: 5,
                            character: ['magic broom_swift cleaner']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should deal 1 damage to chosen character', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.mickeyMousePlayfulSorcerer);
                    context.player1.clickPrompt('Play Mickey Mouse');
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee.damage).toBe(1);
                });
            });
        });
    });
});
