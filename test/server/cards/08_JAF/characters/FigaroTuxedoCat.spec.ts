describe('Figaro - Tuxedo Cat', function() {
    integration(function(contextRef) {
        describe('[PLAYFULNESS] Opposing items enter play exerted', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['figaro_tuxedo cat'],
                        hand: ['lantern']
                    },
                    player2: {
                        hand: ['coconut basket']
                    }
                });
            });

            it('should cause opponent\'s items to enter play exerted', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Opponent plays an item
                context.player2.clickCard(context.coconutBasket);
                context.player2.clickPrompt('Play Coconut Basket');

                // The item should be in play but exerted
                expect(context.coconutBasket).toBeInZone('item');
                expect(context.coconutBasket.exerted).toBe(true);
            });

            it('should NOT cause own items to enter play exerted', function () {
                const { context } = contextRef;

                // Play own item
                context.player1.clickCard(context.lantern);
                context.player1.clickPrompt('Play Lantern');

                // Own item should not be exerted
                expect(context.lantern).toBeInZone('item');
                expect(context.lantern.exerted).toBe(false);
            });
        });
    });
});
