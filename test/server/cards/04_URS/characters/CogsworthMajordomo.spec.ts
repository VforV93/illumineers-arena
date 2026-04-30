describe('Cogsworth Majordomo', function () {
    integration(function (contextRef) {
        describe('[AS YOU WERE!] whenever this character quests, may give chosen character -2 until start of next turn', function () {
            describe('when choosing to apply the debuff to opponent character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['cogsworth_majordomo']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should reduce chosen opposing character strength by 2 when questing', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.peteGamesReferee.getStrength();

                    context.player1.clickCard(context.cogsworthMajordomo);
                    context.player1.clickPrompt('Quest');
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
                });

                it('should expire the debuff at start of the targeted character\'s owner\'s next turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.peteGamesReferee.getStrength();

                    context.player1.clickCard(context.cogsworthMajordomo);
                    context.player1.clickPrompt('Quest');
                    context.player1.clickCard(context.peteGamesReferee);

                    expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);

                    // After player1 passes, player2's turn begins — debuff expires (Pete is player2's card)
                    context.player1.passAction();

                    expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
                    context.player2.passAction();
                    expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
                });
            });

            describe('when choosing not to apply the debuff', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['cogsworth_majordomo']
                        },
                        player2: {
                            character: ['pete_games referee']
                        }
                    });
                });

                it('should allow skipping the optional debuff', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.peteGamesReferee.getStrength();

                    context.player1.clickCard(context.cogsworthMajordomo);
                    context.player1.clickPrompt('Quest');

                    // Decline targeting
                    context.player1.clickPrompt('Choose nothing');

                    expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
                });
            });
        });
    });
});
