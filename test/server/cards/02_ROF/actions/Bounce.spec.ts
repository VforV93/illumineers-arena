describe('Bounce', function () {
    integration(function (contextRef) {
        describe('Return chosen character of yours to your hand to return another chosen character to their player\'s hand', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['bounce'],
                        character: ['elsa_snow queen'],
                        inkwell: 3
                    },
                    player2: {
                        character: ['pete_games referee']
                    }
                });
            });

            it('should return own character to hand then return opponent character to hand', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.bounce);
                context.player1.clickPrompt('Play Bounce');

                // Step 1: choose own character
                context.player1.clickCard(context.elsaSnowQueen);

                // Step 2: choose any character
                context.player1.clickCard(context.peteGamesReferee);

                expect(context.elsaSnowQueen).toBeInZone('hand');
                expect(context.peteGamesReferee).toBeInZone('hand');
                expect(context.bounce).toBeInZone('discard');
            });
        });
    });
});
