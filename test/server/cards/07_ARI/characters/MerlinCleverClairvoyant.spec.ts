describe('Merlin - Clever Clairvoyant', function() {
    integration(function(contextRef) {
        describe('[PRESTIDIGITONIUM] Name a card, reveal top, ink if match', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['merlin_clever clairvoyant'],
                        deck: ['elsa_snow queen', 'doc_bold knight']
                    },
                    player2: {}
                });
            });

            it('should put the top card into inkwell when the named card matches', function () {
                const { context } = contextRef;

                const inkwellBefore = context.player1.inkwell.length;

                context.player1.clickCard(context.merlinCleverClairvoyant);
                context.player1.clickPrompt('Quest');

                // Name the top card correctly
                context.player1.chooseListOption('Elsa Snow Queen');

                // Elsa should be in inkwell exerted
                expect(context.elsaSnowQueen).toBeInZone('inkwell');
                expect(context.player1.inkwell.length).toBe(inkwellBefore + 1);
            });

            it('should leave the top card on deck when the named card does not match', function () {
                const { context } = contextRef;

                const deckBefore = context.player1.deck.length;

                context.player1.clickCard(context.merlinCleverClairvoyant);
                context.player1.clickPrompt('Quest');

                // Name a card that doesn't match the top
                context.player1.chooseListOption('Doc Bold Knight');

                // Elsa should still be on top of deck (no change)
                expect(context.elsaSnowQueen).toBeInZone('deck');
                expect(context.player1.deck.length).toBe(deckBefore);
            });
        });
    });
});
