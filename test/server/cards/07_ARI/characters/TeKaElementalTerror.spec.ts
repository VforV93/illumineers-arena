describe('Te Ka - Elemental Terror', function() {
    integration(function(contextRef) {
        describe('[ANCIENT RAGE] During your turn, whenever an opposing character is exerted, banish them', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['te ka_elemental terror'],
                        hand: ['elsa_ice artisan']
                    },
                    player2: {
                        character: ['abu_mischievous monkey']
                    }
                });
            });

            it('should banish an opposing character when exerted during your turn', function () {
                const { context } = contextRef;

                // Play Elsa Ice Artisan which can exert a character with 3 STR or less
                context.player1.clickCard(context.elsaIceArtisan);
                context.player1.clickPrompt('Play Elsa');

                // Choose to exert Abu (opponent's character with 1 STR)
                context.player1.clickCard(context.abuMischievousMonkey);

                // Abu should be banished by Te Ka's ANCIENT RAGE
                expect(context.abuMischievousMonkey).toBeInZone('discard');
            });
        });

        describe('[ANCIENT RAGE] should NOT trigger during opponent\'s turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['te ka_elemental terror']
                    },
                    player2: {
                        character: ['abu_mischievous monkey']
                    }
                });
            });

            it('should NOT banish an opposing character when they exert during their own turn', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent quests with Abu (exerts during their own turn)
                context.player2.clickCard(context.abuMischievousMonkey);
                context.player2.clickPrompt('Quest');

                // Abu should NOT be banished (it's player2's turn, not player1's)
                expect(context.abuMischievousMonkey).toBeInZone('character');
                expect(context.abuMischievousMonkey.exerted).toBe(true);
            });
        });
    });
});
