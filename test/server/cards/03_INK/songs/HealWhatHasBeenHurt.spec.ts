describe('Heal What Has Been Hurt', function () {
    integration(function (contextRef) {
        describe('Remove up to 3 damage from chosen character. Draw a card.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['heal what has been hurt'],
                        // Elsa W:3, damage:2 → not banished; valid heal target
                        character: [{ card: 'elsa_snow queen', damage: 2 }],
                        deck: ['pete_born to cheat'],
                        inkwell: 4
                    },
                    player2: {}
                });
            });

            it('should remove damage and draw a card when both effects chosen', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.healWhatHasBeenHurt);
                context.player1.clickPrompt('Play Heal What Has Been Hurt');

                // Click first modal choice (non-last) → its sub-effect fires immediately
                context.player1.clickPrompt('Remove up to 3 damage from chosen character');

                // DistributeAmongTargetsPrompt fires here (before remaining button appears)
                context.player1.setDistributeHealingPromptState(new Map([
                    [context.elsaSnowQueen, 2]
                ]));

                // Remaining modal choice: Draw a card
                context.player1.clickPrompt('Draw a card');

                // Elsa healed (2 damage removed → 0)
                expect(context.elsaSnowQueen.damage).toBe(0);
                // Drew 1 card (-1 played +1 drawn = same net)
                expect(context.player1.hand.length).toBe(initialHandSize);
            });

            it('should allow skipping heal (no targets chosen)', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.healWhatHasBeenHurt);
                context.player1.clickPrompt('Play Heal What Has Been Hurt');

                context.player1.clickPrompt('Remove up to 3 damage from chosen character');

                // Skip healing with empty distribution
                context.player1.setDistributeHealingPromptState(new Map());

                context.player1.clickPrompt('Draw a card');

                expect(context.elsaSnowQueen.damage).toBe(2);
            });
        });
    });
});
