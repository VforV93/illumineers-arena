describe('Namaari - Single-Minded Rival', function() {
    integration(function(contextRef) {
        describe('Namaari [STRATEGIC EDGE] when played ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['namaari_single-minded rival', 'elsa_snow queen', 'stitch_carefree surfer'],
                        inkwell: 5
                    }
                });
            });

            it('should allow drawing and discarding when played', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;
                const namaari = context.namaariSinglemindedRival;

                context.player1.clickCard(namaari);
                context.player1.clickPrompt('Play Namaari');

                // Should be prompted to trigger the optional ability
                expect(context.player1).toHaveEnabledPromptButton('Trigger');
                expect(context.player1).toHaveEnabledPromptButton('Pass');
                context.player1.clickPrompt('Trigger');

                // After drawing, hand count should increase by 1
                expect(context.player1.hand.length).toBe(initialHandCount);

                // Should be prompted to discard a card
                expect(context.player1).toBeAbleToSelectExactly(context.player1.hand);
                const cardToDiscard = context.player1.hand[0];
                context.player1.clickCard(cardToDiscard);

                // Hand should be back to original count - 1 (played Namaari)
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
                expect(context.player1.discard.length).toBe(1);
                expect(cardToDiscard).toBeInZone('discard');
                expect(namaari).toBeInZone('character');
            });

            it('should allow passing on the optional ability', function () {
                const { context } = contextRef;

                const initialHandCount = context.player1.hand.length;
                const namaari = context.player1.hand[0];

                context.player1.clickCard(namaari);
                context.player1.clickPrompt('Play Namaari');

                // Pass on the optional ability
                context.player1.clickPrompt('Pass');

                // Hand count should decrease by 1 (only Namaari played, no draw/discard)
                expect(context.player1.hand.length).toBe(initialHandCount - 1);
                expect(context.player1.discard.length).toBe(0);
                expect(namaari).toBeInZone('character');
            });
        });

        describe('Namaari [STRATEGIC EDGE] start of turn ability', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['namaari_single-minded rival']
                    }
                });
            });

            it('should trigger at the start of owner\'s turn and allow draw/discard', function () {
                const { context } = contextRef;

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // After draw phase, should be prompted for the start of turn ability
                expect(context.player1).toHaveEnabledPromptButton('Trigger');
                expect(context.player1).toHaveEnabledPromptButton('Pass');

                context.player1.clickPrompt('Trigger');

                // Should be prompted to discard after drawing
                context.player1.clickCard(context.player1.hand[0]);

                // A card should be in discard
                expect(context.player1.discard.length).toBe(1);
            });

            it('should allow passing on start of turn ability', function () {
                const { context } = contextRef;

                // Pass to next turn
                context.player1.passAction();
                context.player2.passAction();

                // Track discard count
                const discardBefore = context.player1.discard.length;

                // Pass on the ability
                context.player1.clickPrompt('Pass');

                // Discard should remain the same
                expect(context.player1.discard.length).toBe(discardBefore);
            });

            it('should trigger multiple times across turns', function () {
                const { context } = contextRef;

                // First turn
                context.player1.passAction();
                context.player2.passAction();

                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.player1.hand[0]);

                expect(context.player1.discard.length).toBe(1);

                // Second turn
                context.player1.passAction();
                context.player2.passAction();

                expect(context.player1).toHaveEnabledPromptButton('Trigger');
                context.player1.clickPrompt('Trigger');
                context.player1.clickCard(context.player1.hand[0]);

                expect(context.player1.discard.length).toBe(2);
            });
        });
    });
});
