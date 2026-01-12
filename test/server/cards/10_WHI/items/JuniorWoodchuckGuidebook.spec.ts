describe('Junior Woodchuck Guidebook', function() {
    integration(function(contextRef) {
        describe('Junior Woodchuck Guidebook\'s ability [THE BOOK KNOWS EVERYTHING]', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['junior woodchuck guidebook'],
                        deck: ['stitch_rock star', 'elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight'],
                        inkwell: 5
                    }
                });
            });

            it('should allow activation with 1 ink', function () {
                const { context } = contextRef;

                expect(context.juniorWoodchuckGuidebook).toBeInZone('item');

                // Click on the item to activate its ability
                context.player1.clickCard(context.juniorWoodchuckGuidebook);

                // Should have the ability prompt
                expect(context.player1).toHaveEnabledPromptButtons([
                    '[THE BOOK KNOWS EVERYTHING] <EXERT>, <INK_COST> 1 - Banish this item — Draw 2 cards.',
                    'Cancel'
                ]);
            });

            it('should draw 2 cards and banish the item when activated', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                // Activate ability
                context.player1.clickCard(context.juniorWoodchuckGuidebook);
                context.player1.clickPrompt('[THE BOOK KNOWS EVERYTHING] <EXERT>, <INK_COST> 1 - Banish this item — Draw 2 cards.');

                expect(context.player1.exertedInkCount).toBe(1);

                // Should have drawn 2 cards
                expect(context.player1.hand.length).toBe(initialHandSize + 2);
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);

                // Should have spent 1 ink
                expect(context.player1.exertedInkCount).toBe(1);

                // Item should be banished (in discard)
                expect(context.juniorWoodchuckGuidebook).toBeInZone('discard');
            });
        });

        describe('Junior Woodchuck Guidebook when not enough ink', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['junior woodchuck guidebook'],
                        deck: ['stitch_rock star', 'elsa_snow queen'],
                        inkwell: 0
                    }
                });
            });

            it('should not be clickable without enough ink', function () {
                const { context } = contextRef;

                // Item should not be selectable without enough ink
                expect(context.player1).not.toBeAbleToSelect(context.juniorWoodchuckGuidebook);
            });
        });

        describe('Junior Woodchuck Guidebook played from hand and used immediately', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['junior woodchuck guidebook'],
                        deck: ['stitch_rock star', 'elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight'],
                        inkwell: 5
                    }
                });
            });

            it('should be playable and immediately usable in the same turn', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                // Play the item from hand
                expect(context.juniorWoodchuckGuidebook).toBeInZone('hand');
                context.player1.clickCard(context.juniorWoodchuckGuidebook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    'Play Junior Woodchuck Guidebook',
                    'Ink',
                    'Cancel'
                ]);
                context.player1.clickPrompt('Play Junior Woodchuck Guidebook');

                // Item should now be in play
                expect(context.juniorWoodchuckGuidebook).toBeInZone('item');
                expect(context.player1.exertedInkCount).toBe(2); // Cost 2 to play

                // Immediately activate its ability
                context.player1.clickCard(context.juniorWoodchuckGuidebook);
                expect(context.player1).toHaveEnabledPromptButtons([
                    '[THE BOOK KNOWS EVERYTHING] <EXERT>, <INK_COST> 1 - Banish this item — Draw 2 cards.',
                    'Cancel'
                ]);
                context.player1.clickPrompt('[THE BOOK KNOWS EVERYTHING] <EXERT>, <INK_COST> 1 - Banish this item — Draw 2 cards.');

                // Should have spent 3 ink total (2 to play + 1 for ability)
                expect(context.player1.exertedInkCount).toBe(3);

                // Should have drawn 2 cards (net +1 since we played 1 from hand)
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 2);
                expect(context.player1.deck.length).toBe(initialDeckSize - 2);

                // Item should be banished (in discard)
                expect(context.juniorWoodchuckGuidebook).toBeInZone('discard');
            });
        });
    });
});
