describe('Gathering Knowledge and Wisdom', function() {
    integration(function(contextRef) {
        describe('Gathering Knowledge and Wisdom\'s ability, gain 2 lore', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['gathering knowledge and wisdom'],
                        inkwell: ['elsa_snow queen', 'elsa_spirit of winter']
                    },
                    player2: {
                        hand: ['fire the cannons!']
                    }
                });
            });

            it('should gain 2 lore when played', function () {
                const { context } = contextRef;

                const initialLore = context.player1.lore;

                // Play Gathering Knowledge and Wisdom
                context.player1.clickCard(context.gatheringKnowledgeAndWisdom);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Gathering Knowledge and Wisdom',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Gathering Knowledge and Wisdom');

                // Verify that player1 gained 2 lore
                expect(context.player1.lore).toBe(initialLore + 2);

                // Verify the action card is in discard
                expect(context.gatheringKnowledgeAndWisdom).toBeInZone('discard');
            });
        });
    });
});

