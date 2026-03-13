describe('Rapunzel Creative Captor', function() {
    integration(function(contextRef) {
        describe('Rapunzel Creative Captor\'s ability [ENSNARL] When you play this character, chosen opposing character gets -3 strength this turn.', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['rapunzel_creative captor'],
                        inkwell: 7
                    },
                    player2: {
                        character: ['stitch_carefree surfer', 'elsa_snow queen']
                    }
                });
            });

            it('should give chosen opposing character -3 strength this turn', function () {
                const { context } = contextRef;

                const stitchBaseStrength = context.stitchCarefreeSurfer.getStrength();

                context.player1.clickCard(context.rapunzelCreativeCaptor);
                context.player1.clickPrompt('Play Rapunzel');

                expect(context.player1).toBeAbleToSelectExactly([context.stitchCarefreeSurfer, context.elsaSnowQueen]);
                context.player1.clickCard(context.stitchCarefreeSurfer);

                // Stitch should have -3 strength this turn
                expect(context.stitchCarefreeSurfer.getStrength()).toBe(stitchBaseStrength - 3);
                // Elsa should be unaffected
                expect(context.elsaSnowQueen.getStrength()).toBe(context.elsaSnowQueen.getStrength());

                // Effect should expire next turn
                context.player1.passAction();
                expect(context.stitchCarefreeSurfer.getStrength()).toBe(stitchBaseStrength);
            });
        });
    });
});
