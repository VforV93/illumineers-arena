describe('The Robot Queen', function() {
    integration(function(contextRef) {
        describe('The Robot Queen\'s ability [MAJOR MALFUNCTION] Whenever you play a character, you may pay 1 and banish this item to deal 2 damage to chosen character.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        item: ['the robot queen'],
                        hand: ['elsa_snow queen'],
                        inkwell: 6
                    },
                    player2: {
                        character: ['stitch_carefree surfer']
                    }
                });
            });

            it('should deal 2 damage to chosen character when triggered, banishing itself', function () {
                const { context } = contextRef;

                expect(context.stitchCarefreeSurfer.damage).toBe(0);

                // Play a character to trigger The Robot Queen
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                // Optional paid triggers with a target go straight to target selection
                expect(context.player1).toHaveEnabledPromptButton('Pass');
                expect(context.player1).toBeAbleToSelectExactly([context.elsaSnowQueen, context.stitchCarefreeSurfer]);
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // Stitch should take 2 damage
                expect(context.stitchCarefreeSurfer.damage).toBe(2);
                // The Robot Queen should be banished
                expect(context.theRobotQueen).toBeInZone('discard');
            });

            it('should allow declining to use the ability', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickPrompt('Play Elsa');

                expect(context.player1).toHaveEnabledPromptButton('Pass');
                context.player1.clickPrompt('Pass');

                // Stitch should not take damage
                expect(context.stitchCarefreeSurfer.damage).toBe(0);
                // The Robot Queen should remain in play
                expect(context.theRobotQueen).toBeInZone('item');
            });
        });
    });
});
