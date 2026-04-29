describe('Maximus Relentless Pursuer', function () {
    integration(function (contextRef) {
        describe('[CROWN GUARD] when played, chosen character gets -2 this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['maximus_relentless pursuer'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should reduce chosen character strength by 2 when Maximus is played', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.maximusRelentlessPursuer);
                context.player1.clickPrompt('Play Maximus');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore - 2);
                expect(context.maximusRelentlessPursuer).toBeInZone('character');
            });

            it('should restore strength at end of turn', function () {
                const { context } = contextRef;

                const strengthBefore = context.peteGamesReferee.getStrength();

                context.player1.clickCard(context.maximusRelentlessPursuer);
                context.player1.clickPrompt('Play Maximus');
                context.player1.clickCard(context.peteGamesReferee);

                context.player1.passAction();

                expect(context.peteGamesReferee.getStrength()).toBe(strengthBefore);
            });
        });
    });
});
