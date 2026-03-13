describe('Webby\'s Diary', function() {
    integration(function(contextRef) {
        describe('Webby\'s Diary\'s ability [LATEST ENTRY] Whenever you put a card under one of your characters or locations, you may pay 1 to draw a card.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['webby\'s diary'],
                        character: ['gaston_frightful bully'],  // has Boost 2
                        deck: ['elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should offer to draw a card for 1 ink when a card is put under a friendly character', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;
                const initialInkExerted = context.player1.exertedInkCount;

                // Use Boost to put a card under Gaston
                context.player1.clickCard(context.gastonFrightfulBully);
                expect(context.player1).toHaveEnabledPromptButton('[Boost] 2<INK_COST>');
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                // Webby's Diary should trigger
                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Trigger');

                // Boost spent 2 ink, then the diary spent 1 more ink to draw
                expect(context.player1.exertedInkCount).toBe(initialInkExerted + 3);
                expect(context.player1.hand.length).toBe(initialHandSize + 1);
                expect(context.player1.deck.length).toBe(initialDeckSize - 2); // -1 under Gaston, -1 drawn
            });

            it('should allow declining to draw', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialInkExerted = context.player1.exertedInkCount;

                context.player1.clickCard(context.gastonFrightfulBully);
                context.player1.clickPrompt('[Boost] 2<INK_COST>');

                expect(context.player1).toHaveEnabledPromptButtons(['Trigger', 'Pass']);
                context.player1.clickPrompt('Pass');

                // Only Boost spent ink; the diary was declined
                expect(context.player1.exertedInkCount).toBe(initialInkExerted + 2);
                expect(context.player1.hand.length).toBe(initialHandSize);
            });
        });
    });
});
