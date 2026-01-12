describe('Black Heron - Real Bad Egg', function() {
    integration(function(contextRef) {
        describe('Black Heron Real Bad Egg is a vanilla character with no abilities', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['black heron_real bad egg'],
                        inkwell: 2
                    },
                    player2: {
                        character: []
                    }
                });
            });

            it('should be playable as a vanilla character', function () {
                const { context } = contextRef;

                // Play Black Heron
                context.player1.clickCard(context.blackHeronRealBadEgg);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Black Heron',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Black Heron');

                // Verify Black Heron is in play
                expect(context.blackHeronRealBadEgg).toBeInZone('character');
                expect(context.player1.exertedInkCount).toBe(2);
            });

            it('should be able to quest', function () {
                const { context } = contextRef;

                // Play Black Heron
                context.player1.clickCard(context.blackHeronRealBadEgg);
                context.player1.clickPrompt('Play Black Heron');

                // Pass turn to ready Black Heron
                context.player1.passAction();
                context.player2.passAction();

                // Quest with Black Heron
                context.player1.clickCard(context.blackHeronRealBadEgg);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Quest');

                // Verify quest succeeded
                expect(context.blackHeronRealBadEgg.exerted).toBe(true);
                expect(context.player1.lore).toBe(1); // quest value is 1
            });
        });
    });
});
