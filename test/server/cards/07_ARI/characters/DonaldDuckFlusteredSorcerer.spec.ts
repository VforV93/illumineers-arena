describe('Donald Duck - Flustered Sorcerer', function() {
    integration(function(contextRef) {
        describe('[OBFUSCATE!] Opponents need 25 lore to win the game', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['donald duck_flustered sorcerer']
                    },
                    player2: {}
                });
            });

            it('should require opponent to have 25 lore to win instead of 20', function () {
                const { context } = contextRef;

                expect(context.player2Object.loreToWin).toBe(25);
                expect(context.player1Object.loreToWin).toBe(20);
            });

            it('should not end the game when opponent reaches 20 lore', function () {
                const { context } = contextRef;

                // Give opponent 20 lore — normally enough to win
                context.player2Object.addLore(20);
                expect(context.player2Object.lore).toBe(20);

                // Game should NOT be over — opponent needs 25
                expect(context.game.winner).toBeUndefined();
            });
        });
    });
});
