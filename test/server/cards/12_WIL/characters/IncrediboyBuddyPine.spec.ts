describe('Incrediboy Buddy Pine', function () {
    integration(function (contextRef) {
        describe('[Nerding Out] - gains 1 lore when a Hero is in play (player1 side)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: ['incrediboy_buddy pine'],
                        inkwell: 4,
                        lore: 2
                    },
                    player2: {}
                });
            });

            it('should gain 1 lore when a Hero character is in play on your side', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.incrediboyBuddyPine);
                context.player1.clickPrompt('Play Incrediboy');

                // Elsa is a Hero — Nerding Out fires, player1 gains 1 lore
                expect(context.player1.lore).toBe(3);
            });
        });

        describe('[Nerding Out] - gains 1 lore when a Hero is in play (opponent side)', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['incrediboy_buddy pine'],
                        inkwell: 4,
                        lore: 2
                    },
                    player2: {
                        character: ['elsa_snow queen']
                    }
                });
            });

            it('should gain 1 lore when a Hero character is in play on opponent side', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.incrediboyBuddyPine);
                context.player1.clickPrompt('Play Incrediboy');

                // Elsa (player2) is a Hero — condition met
                expect(context.player1.lore).toBe(3);
            });
        });

        describe('[Nerding Out] - does NOT gain lore when no Hero in play', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['pete_games referee'],
                        hand: ['incrediboy_buddy pine'],
                        inkwell: 4,
                        lore: 2
                    },
                    player2: {}
                });
            });

            it('should not gain lore when no Hero character is in play', function () {
                const { context } = contextRef;

                // Pete is not a Hero (Villain subtype)
                context.player1.clickCard(context.incrediboyBuddyPine);
                context.player1.clickPrompt('Play Incrediboy');

                expect(context.player1.lore).toBe(2);
            });
        });
    });
});
