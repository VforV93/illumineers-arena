describe('Plunger Crossbow', function () {
    integration(function (contextRef) {
        describe('[Suction Technology] - draw a card then discard a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['plunger crossbow'],
                        hand: ['elsa_snow queen'],
                        deck: ['doc_bold knight', 'pete_games referee'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should draw a card then discard a card', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;

                context.player1.clickCard(context.plungerCrossbow);
                context.player1.clickPrompt('[Suction Technology] <EXERT>, 2 <INK_COST> — Draw a card, then choose and discard a card.');

                // Drew a card (+1), now must discard
                // After draw: hand = initialHandSize + 1
                expect(context.player1.hand.length).toBe(initialHandSize + 1);

                // Choose a card to discard from hand
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.docBoldKnight]);
                context.player1.clickCard(context.elsaSnowQueen);

                // Net hand size: same as before (drew 1, discarded 1)
                expect(context.player1.hand.length).toBe(initialHandSize);
                expect(context.elsaSnowQueen).toBeInZone('discard');
                expect(context.plungerCrossbow.exerted).toBeTrue();
                expect(context.player1.exertedInkCount).toBe(2);
            });
        });
    });
});
