describe('Wind-Up Frog Sid\'s Toy', function () {
    integration(function (contextRef) {
        describe('[Added Traction] - costs 2 less if a Toy was banished this turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        // Hamm: Toy, W=3 — will be banished by Pete (S=3)
                        character: ['hamm_piggy bank'],
                        hand: ['wind-up frog_sid\'s toy'],
                        inkwell: 5
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }]
                    }
                });
            });

            it('should cost 0 ink (discounted from 2) when a Toy was banished this turn', function () {
                const { context } = contextRef;

                // Challenge Pete with Hamm — Pete (S=3) banishes Hamm (W=3)
                context.player1.clickCard(context.hammPiggyBank);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.hammPiggyBank).toBeInZone('discard');

                // Play Wind-Up Frog — cost reduced from 2 to 0 by Added Traction
                context.player1.clickCard(context.windupFrogSidsToy);
                context.player1.clickPrompt('Play Wind-Up Frog');

                expect(context.windupFrogSidsToy).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(0);
            });
        });

        describe('[Added Traction] - normal cost when no Toy was banished', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['wind-up frog_sid\'s toy'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should cost full price (2 ink) when no Toy was banished this turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.windupFrogSidsToy);
                context.player1.clickPrompt('Play Wind-Up Frog');

                expect(context.windupFrogSidsToy).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
