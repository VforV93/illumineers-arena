describe('Patch Intimidating Pup', function () {
    integration(function (contextRef) {
        describe('[BARK] exert to give chosen character -2 until start of next turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['patch_intimidating pup']
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should reduce chosen character strength by 2', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.patchIntimidatingPup);
                context.player1.clickPrompt('[BARK] <EXERT> — Chosen character gets -2 until the start of your next turn.');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
                expect(context.patchIntimidatingPup.exerted).toBe(true);
            });

            it('should expire the debuff at start of the targeted character\'s owner\'s next turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.patchIntimidatingPup);
                context.player1.clickPrompt('[BARK] <EXERT> — Chosen character gets -2 until the start of your next turn.');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);

                // After player1 passes, player2's turn begins — debuff expires (Pete is player2's card)
                context.player1.passAction();
                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
                context.player2.passAction();
                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });
        });
    });
});
