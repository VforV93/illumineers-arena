describe('Arthur - Determined Squire', function() {
    integration(function(contextRef) {
        describe('[NO MORE BOOKS] Skip your turn\'s Draw step', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: ['arthur_determined squire'],
                        deck: ['elsa_snow queen', 'ariel_adventurous collector', 'doc_bold knight']
                    },
                    player2: {
                        deck: ['maleficent_monstrous dragon', 'stitch_carefree surfer', 'basil_practiced detective']
                    }
                });
            });

            it('should skip the draw step for the controlling player', function () {
                const { context } = contextRef;

                const player1HandBefore = context.player1.hand.length;
                const player1DeckBefore = context.player1.deck.length;

                // Pass both players to advance turns until player1's next turn begins
                context.player1.passAction();
                context.player2.passAction();

                // Player1's new turn: draw step should be skipped
                expect(context.player1.hand.length).toBe(player1HandBefore);
                expect(context.player1.deck.length).toBe(player1DeckBefore);
            });

            it('should NOT skip the opponent\'s draw step', function () {
                const { context } = contextRef;

                // Pass player1's action to get to player2's turn (which includes a draw step)
                context.player1.passAction();

                const player2HandBefore = context.player2.hand.length;

                // Pass player2's action, then player1's next turn (draw skipped), to reach player2's next turn
                context.player2.passAction();
                context.player1.passAction();

                // Player2 should have drawn a card on their turn
                expect(context.player2.hand.length).toBe(player2HandBefore + 1);
            });
        });
    });
});
