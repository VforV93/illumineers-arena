describe('Yzma - Exasperated Schemer', function() {
    integration(function(contextRef) {
        describe('Yzma [HOW SHALL I DO IT?] when played ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['yzma_exasperated schemer', 'elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 2
                    }
                });
            });

            it('should allow drawing and discarding when played', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;
                const yzma = context.yzmaExasperatedSchemer;

                context.player1.clickCard(yzma);
                context.player1.clickPrompt('Play Yzma');

                // Should be prompted to trigger the optional ability
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // After drawing, hand count should increase by 1 (but Yzma was played so net 0)
                expect(context.player1.hand.length).toBe(initialHandCount);

                // Should be prompted to discard a card
                expect(context.player1).toBeAbleToSelectExactly(context.player1.hand);
                const cardToDiscard = context.player1.hand[0];
                context.player1.clickCard(cardToDiscard);

                // Hand should be back to original count - 1 (played Yzma)
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
                expect(context.player1.discard.length).toBe(1);
                expect(cardToDiscard).toBeInZone('discard');
                expect(yzma).toBeInZone('character');
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;
                const yzma = context.player1.hand[0];

                context.player1.clickCard(yzma);
                context.player1.clickPrompt('Play Yzma');

                // Pass on the optional ability
                context.player1.clickPrompt('Pass');

                // Hand count should decrease by 1 (only Yzma played, no draw/discard)
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
                expect(context.player1.discard.length).toBe(0);
                expect(yzma).toBeInZone('character');
            });
        });
    });
});
