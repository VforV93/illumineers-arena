describe('Fragile As A Flower', function() {
    integration(function(contextRef) {
        describe('Fragile As A Flower - draw a card, then exert chosen character with cost 2 or less and they can\'t ready at start of their next turn', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['fragile as a flower'],
                        deck: ['basil_practiced detective', 'elsa_snow queen'],
                        inkwell: 4
                    },
                    player2: {
                        character: [
                            'doc_bold knight',         // cost 2 - valid target
                            'stitch_carefree surfer'   // cost 7 - invalid target
                        ]
                    }
                });
            });

            it('should draw a card, then exert a character with cost 2 or less who can\'t ready next turn', function () {
                const { context } = contextRef;

                const initialHandSize = context.player1.hand.length;
                const initialDeckSize = context.player1.deck.length;

                expect(context.docBoldKnight.exerted).toBeFalse();

                context.player1.clickCard(context.fragileAsAFlower);
                context.player1.clickPrompt('Play Fragile As A Flower');

                // Should show modal choices
                expect(context.player1).toHaveExactPromptButtons([
                    'Draw a card',
                    'Exert chosen character with cost 2 or less'
                ]);

                // Click draw first
                context.player1.clickPrompt('Draw a card');

                // Should have drawn a card
                expect(context.player1.hand.length).toBe(initialHandSize - 1 + 1); // -1 played, +1 drawn
                expect(context.player1.deck.length).toBe(initialDeckSize - 1);

                // Remaining choice
                expect(context.player1).toHaveExactPromptButtons([
                    'Exert chosen character with cost 2 or less'
                ]);
                context.player1.clickPrompt('Exert chosen character with cost 2 or less');

                // Only doc (cost 2) should be selectable, not Stitch (cost 7)
                expect(context.player1).toBeAbleToSelect(context.docBoldKnight);
                expect(context.player1).toBeAbleToSelectNoneOf([context.stitchCarefreeSurfer]);

                context.player1.clickCard(context.docBoldKnight);

                // Doc should be exerted
                expect(context.docBoldKnight.exerted).toBeTrue();

                // Pass to player 2's turn - Doc should not ready
                context.player1.passAction();
                expect(context.docBoldKnight.exerted).toBeTrue();

                // Doc should ready again after that turn ends
                context.player2.passAction();
                context.player1.passAction();
                expect(context.docBoldKnight.exerted).toBeFalse();
            });
        });
    });
});
