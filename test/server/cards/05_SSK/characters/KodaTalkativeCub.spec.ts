describe('Koda - Talkative Cub', function() {
    integration(function(contextRef) {
        describe('[TELL EVERYBODY] During opponents\' turns, you can\'t lose lore', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['koda_talkative cub']
                    },
                    player2: {}
                });
            });

            it('should prevent lore loss during opponent\'s turn', function () {
                const { context } = contextRef;

                // Give player1 some lore
                context.player1Object.addLore(5);
                expect(context.player1Object.lore).toBe(5);

                // Pass to opponent's turn
                context.player1.passAction();

                // During opponent's turn, try to lose lore
                context.player1Object.addLore(-3);

                // Should still have 5 lore (loss prevented)
                expect(context.player1Object.lore).toBe(5);
            });

            it('should allow lore loss during own turn', function () {
                const { context } = contextRef;

                // Give player1 some lore
                context.player1Object.addLore(5);
                expect(context.player1Object.lore).toBe(5);

                // During own turn, lore loss should work
                context.player1Object.addLore(-3);

                // Should have 2 lore
                expect(context.player1Object.lore).toBe(2);
            });
        });
    });
});
