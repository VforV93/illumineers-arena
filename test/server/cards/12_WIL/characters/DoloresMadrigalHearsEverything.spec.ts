describe('Dolores Madrigal Hears Everything', function () {
    integration(function (contextRef) {
        describe('[No Secrets] - looks at chosen opponent\'s hand when played', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dolores madrigal_hears everything'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['elsa_snow queen', 'doc_bold knight']
                    }
                });
            });

            it('should enter play and resolve the look-at-hand ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.doloresMadrigalHearsEverything);
                context.player1.clickPrompt('Play Dolores Madrigal');

                // Dolores enters play
                expect(context.doloresMadrigalHearsEverything).toBeInZone('character');

                // Opponent's hand is unchanged (look-at is ViewOnly, no cards moved)
                expect(context.player2.hand.length).toBe(2);
            });
        });

        describe('[No Secrets] - Dolores costs 5 ink', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['dolores madrigal_hears everything'],
                        inkwell: 5
                    },
                    player2: {}
                });
            });

            it('should cost 5 ink to play', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.doloresMadrigalHearsEverything);
                context.player1.clickPrompt('Play Dolores Madrigal');

                expect(context.player1.exertedInkCount).toBe(5);
                expect(context.doloresMadrigalHearsEverything).toBeInZone('character');
            });
        });
    });
});
