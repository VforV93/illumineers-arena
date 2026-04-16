describe('Pterodactyl Janie Doll Sid\'s Toy', function () {
    integration(function (contextRef) {
        describe('[Double Transplant] - triggers when banished during owner\'s turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pterodactyl janie doll_sid\'s toy'],
                        lore: 3
                    },
                    player2: {
                        character: [{ card: 'pete_games referee', exerted: true }],
                        lore: 5
                    }
                });
            });

            it('should make opponent lose 1 lore and gain 1 lore when banished during your turn', function () {
                const { context } = contextRef;

                // Player1 challenges Pete with Pterodactyl (S:1 vs W:3, Pete survives; Pete S:3 vs W:1, Pterodactyl banished)
                context.player1.clickCard(context.pterodactylJanieDollSidsToy);
                context.player1.clickPrompt('Challenge');
                context.player1.clickCard(context.peteGamesReferee);

                // Pterodactyl banished during player1's turn
                expect(context.pterodactylJanieDollSidsToy).toBeInZone('discard');

                // [Double Transplant]: player2 loses 1 lore, player1 gains 1 lore
                expect(context.player2.lore).toBe(4);
                expect(context.player1.lore).toBe(4);
            });
        });

        describe('[Double Transplant] - does NOT trigger when banished during opponent\'s turn', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'pterodactyl janie doll_sid\'s toy', exerted: true }],
                        lore: 3
                    },
                    player2: {
                        character: ['pete_games referee'],
                        lore: 5
                    }
                });
            });

            it('should not trigger when banished during the opponent\'s turn', function () {
                const { context } = contextRef;

                // Player1 passes — it becomes player2's turn
                context.player1.passAction();

                // Player2 challenges Pterodactyl (exerted) — banished during player2's turn
                context.player2.clickCard(context.peteGamesReferee);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.pterodactylJanieDollSidsToy);

                expect(context.pterodactylJanieDollSidsToy).toBeInZone('discard');

                // [Double Transplant] does NOT trigger — lore unchanged
                expect(context.player1.lore).toBe(3);
                expect(context.player2.lore).toBe(5);
            });
        });
    });
});
