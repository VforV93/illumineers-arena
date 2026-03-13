describe('Hen Wen Prophetic Pig', function() {
    integration(function(contextRef) {
        describe('Hen Wen Prophetic Pig\'s ability [FUTURE SIGHT] Whenever this character quests, look at the top card of your deck. Put it on either the top or the bottom of your deck.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['hen wen_prophetic pig'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should show top card and allow keeping it on top when questing', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const topCard = context.player1.deck[0];

                context.player1.clickCard(context.henWenPropheticPig);
                context.player1.clickPrompt('Quest');

                // Should be prompted with top card options (per-card buttons)
                context.player1.clickPerCardButton('Put on top');

                // Deck size should be unchanged
                expect(context.player1.deck.length).toBe(initialDeckSize);
                // The same card should still be on top
                expect(context.player1.deck[0]).toBe(topCard);
            });

            it('should move top card to bottom of deck when chosen', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;
                const topCard = context.player1.deck[0];

                context.player1.clickCard(context.henWenPropheticPig);
                context.player1.clickPrompt('Quest');

                context.player1.clickPerCardButton('Put on bottom');

                // Deck size should be unchanged
                expect(context.player1.deck.length).toBe(initialDeckSize);
                // The former top card should now be at the bottom
                expect(context.player1.deck[context.player1.deck.length - 1]).toBe(topCard);
            });
        });
    });
});
