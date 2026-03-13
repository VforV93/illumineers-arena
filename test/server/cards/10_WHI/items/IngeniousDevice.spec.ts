describe('Ingenious Device', function() {
    integration(function(contextRef) {
        describe('Ingenious Device\'s ability [SURPRISE PACKAGE] Exert + 2 ink + banish self: draw a card then discard a card', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['ingenious device'],
                        hand: ['elsa_snow queen', 'doc_bold knight'],
                        deck: ['stitch_carefree surfer', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should draw a card and prompt to discard a card when activated', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;
                const initialInkExerted = context.player1.exertedInkCount;

                context.player1.clickCard(context.ingeniousDevice);
                expect(context.player1).toHaveEnabledPromptButton('[SURPRISE PACKAGE] <EXERT>, 2 <INK_COST>, Banish this item — Draw a card, then choose and discard a card.');
                context.player1.clickPrompt('[SURPRISE PACKAGE] <EXERT>, 2 <INK_COST>, Banish this item — Draw a card, then choose and discard a card.');

                // Should have drawn a card
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);
                // 2 ink should be spent
                expect(context.player1.exertedInkCount).toBe(initialInkExerted + 2);

                // Should prompt to discard a card
                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.player1.hand.length).toBe(initialHandSize); // net 0 change (drew 1, discarded 1)
            });
        });

        describe('Ingenious Device\'s ability [TIME GROWS SHORT] When this item is banished during your turn, deal 3 damage to chosen character or location.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['ingenious device'],
                        hand: ['elsa_snow queen', 'doc_bold knight'],
                        deck: ['stitch_carefree surfer', 'basil_practiced detective'],
                        inkwell: 5
                    },
                    player2: {
                        character: ['stitch_rock star']
                    }
                });
            });

            it('should deal 3 damage to chosen target when Ingenious Device is banished during your turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.ingeniousDevice);
                context.player1.clickPrompt('[SURPRISE PACKAGE] <EXERT>, 2 <INK_COST>, Banish this item — Draw a card, then choose and discard a card.');

                // Draw triggers first, then discard
                context.player1.hand[0]; // just accessed
                context.player1.clickCard(context.player1.hand[0]);

                // TIME GROWS SHORT triggers - select a target for 3 damage
                expect(context.player1).toBeAbleToSelect(context.stitchRockStar);
                context.player1.clickCard(context.stitchRockStar);

                expect(context.stitchRockStar.damage).toBe(3);
                expect(context.ingeniousDevice).toBeInZone('discard');
            });
        });
    });
});
