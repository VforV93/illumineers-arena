describe('Gadget\'s Goggles', function () {
    integration(function (contextRef) {
        describe('[Enhanced Vision] - selected card stays on top, other goes to bottom', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['gadget\'s goggles'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should keep selected card on top and send the other to the bottom', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.gadgetsGoggles);
                context.player1.clickPrompt('[Enhanced Vision] <EXERT>, 1 <INK_COST> — Look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.');

                // Select Elsa to keep on top (no action = stays on top)
                context.player1.clickCardInDisplayCardPrompt(context.elsaSnowQueen);

                // Deck size unchanged, Elsa is still on top, Doc is on bottom
                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.player1.deck[0]).toBe(context.elsaSnowQueen);
                expect(context.player1.deck[context.player1.deck.length - 1]).toBe(context.docBoldKnight);

                expect(context.gadgetsGoggles.exerted).toBe(true);
                expect(context.player1.exertedInkCount).toBe(1);
            });
        });

        describe('[Enhanced Vision] - can choose the second card to stay on top', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['gadget\'s goggles'],
                        deck: ['elsa_snow queen', 'doc_bold knight', 'pete_games referee'],
                        inkwell: 3
                    },
                    player2: {}
                });
            });

            it('should put Doc on bottom and Elsa on top when Doc is selected', function () {
                const { context } = contextRef;

                const initialDeckSize = context.player1.deck.length;

                context.player1.clickCard(context.gadgetsGoggles);
                context.player1.clickPrompt('[Enhanced Vision] <EXERT>, 1 <INK_COST> — Look at the top 2 cards of your deck. Put one on the top of your deck and the other on the bottom.');

                // Select Doc to stay on top — Elsa goes to bottom
                context.player1.clickCardInDisplayCardPrompt(context.docBoldKnight);

                expect(context.player1.deck.length).toBe(initialDeckSize);
                expect(context.player1.deck[0]).toBe(context.docBoldKnight);
                expect(context.player1.deck[context.player1.deck.length - 1]).toBe(context.elsaSnowQueen);
            });
        });
    });
});
