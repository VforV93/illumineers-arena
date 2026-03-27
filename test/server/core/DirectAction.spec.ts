describe('directAction', function() {
    integration(function(contextRef) {
        describe('when questing via directAction', function() {
            beforeEach(function() {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['elsa_snow queen'],
                        hand: [],
                    },
                    player2: {
                        character: ['basil_practiced detective'],
                    }
                });
            });

            it('should quest successfully with a valid quest action type', function() {
                const { context } = contextRef;

                const elsa = context.elsaSnowQueen;
                const initialLore = context.player1.lore;

                // Use directAction to quest
                context.game.directAction(context.player1Object.id, {
                    sourceCardUuid: elsa.uuid,
                    actionType: 'quest',
                });
                context.game.continue();

                // Character should be exerted after questing
                expect(elsa.exerted).toBe(true);
                // Lore should have increased by quest value
                expect(context.player1.lore).toBeGreaterThan(initialLore);
            });

            it('should be a no-op with an invalid action type', function() {
                const { context } = contextRef;

                const elsa = context.elsaSnowQueen;
                const initialLore = context.player1.lore;

                // Use directAction with an action type the card doesn't support
                context.game.directAction(context.player1Object.id, {
                    sourceCardUuid: elsa.uuid,
                    actionType: 'moveToLocation',
                });
                context.game.continue();

                // Character should NOT be exerted
                expect(elsa.exerted).toBe(false);
                // Lore should remain unchanged
                expect(context.player1.lore).toBe(initialLore);
            });

            it('should be a no-op when called by the non-active player', function() {
                const { context } = contextRef;

                const basil = context.basilPracticedDetective;

                // Player 2 tries to use directAction but it's player 1's turn
                context.game.directAction(context.player2Object.id, {
                    sourceCardUuid: basil.uuid,
                    actionType: 'quest',
                });
                context.game.continue();

                // Character should NOT be exerted since it's not player2's turn
                expect(basil.exerted).toBe(false);
            });
        });
    });
});
