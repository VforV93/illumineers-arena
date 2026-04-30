describe('Merlin Turtle', function () {
    integration(function (contextRef) {
        describe('[GIVE ME TIME TO THINK] When you play this character, look at the top 2 cards of your deck. Put one on top and the other on the bottom.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['merlin_turtle'],
                        deck: ['elsa_snow queen', 'basil_practiced detective', 'banzai_taunting hyena'],
                        inkwell: 10
                    },
                    player2: {}
                });
            });

            it('should let player choose which of top 2 cards to keep on top', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.merlinTurtle);
                context.player1.clickPrompt('Play Merlin');

                // Show top 2 cards: Elsa and Basil
                expect(context.player1).toHaveExactDisplayPromptCards({
                    selectable: [context.elsaSnowQueen, context.basilPracticedDetective]
                });

                // Select Basil to go to top
                context.player1.clickCardInDisplayCardPrompt(context.basilPracticedDetective);

                // Basil is on top, Elsa on bottom
                expect(context.player1.deck[0]).toBe(context.basilPracticedDetective);
                expect(context.elsaSnowQueen).toBeInBottomOfDeck(context.player1, 1);
            });
        });
    });
});
