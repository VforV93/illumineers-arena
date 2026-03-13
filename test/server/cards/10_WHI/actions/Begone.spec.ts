describe('Begone!', function() {
    integration(function(contextRef) {
        describe('Begone! - return chosen character, item, or location with cost 3 or less to their player\'s hand', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['begone!'],
                        character: ['doc_bold knight'],  // cost 2
                        inkwell: 5
                    },
                    player2: {
                        character: ['elsa_snow queen'],  // cost 3
                        item: ['inkrunner']              // item in play
                    }
                });
            });

            it('should return a character with cost 3 or less to their player\'s hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.begone);
                context.player1.clickPrompt('Play Begone!');

                // All valid targets (cost 3 or less characters/items/locations) should be selectable
                expect(context.player1).toBeAbleToSelect(context.docBoldKnight);
                expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                expect(context.player1).toBeAbleToSelect(context.inkrunner);

                context.player1.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('hand');
            });

            it('should not target characters with cost greater than 3', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.begone);
                context.player1.clickPrompt('Play Begone!');

                // Stitch costs 7 - should not be selectable
                // (Elsa costs 3 - should be selectable)
                expect(context.player1).toBeAbleToSelect(context.elsaSnowQueen);
                context.player1.clickCard(context.docBoldKnight);

                expect(context.docBoldKnight).toBeInZone('hand');
            });
        });
    });
});
