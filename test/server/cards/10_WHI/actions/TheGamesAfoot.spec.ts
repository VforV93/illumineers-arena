describe('The Game\'s Afoot!', function() {
    integration(function(contextRef) {
        describe('The Game\'s Afoot! - move up to 2 characters to same location for free, that location gains Resist +2', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['the game\'s afoot!'],
                        character: ['elsa_snow queen', 'doc_bold knight', 'stitch_carefree surfer'],
                        location: ['the great illuminary_abandoned laboratory'],
                        inkwell: 6
                    },
                    player2: {}
                });
            });

            it('should move up to 2 characters to a location for free and grant it Resist +2', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theGamesAfoot);
                context.player1.clickPrompt('Play The Game\'s Afoot!');

                // Should prompt to choose up to 2 characters to move
                expect(context.player1).toBeAbleToSelectAllOf([context.elsaSnowQueen, context.docBoldKnight, context.stitchCarefreeSurfer]);
                context.player1.clickCard(context.elsaSnowQueen);
                context.player1.clickCard(context.docBoldKnight);
                context.player1.clickPrompt('Done');

                // Should then prompt to choose a location
                expect(context.player1).toBeAbleToSelectExactly([context.theGreatIlluminaryAbandonedLaboratory]);
                context.player1.clickCard(context.theGreatIlluminaryAbandonedLaboratory);

                // Characters should be at the location
                expect(context.elsaSnowQueen.isInLocation(context.theGreatIlluminaryAbandonedLaboratory)).toBeTrue();
                expect(context.docBoldKnight.isInLocation(context.theGreatIlluminaryAbandonedLaboratory)).toBeTrue();
                expect(context.stitchCarefreeSurfer.isInLocation(context.theGreatIlluminaryAbandonedLaboratory)).toBeFalse();

                // Location should have Resist +2
                expect(context.theGreatIlluminaryAbandonedLaboratory.hasSomeKeyword('resist')).toBeTrue();
            });

            it('should allow choosing no characters', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.theGamesAfoot);
                context.player1.clickPrompt('Play The Game\'s Afoot!');

                expect(context.player1).toHaveEnabledPromptButton('Choose nothing');
                context.player1.clickPrompt('Choose nothing');

                // No characters should have moved
                expect(context.elsaSnowQueen.isInLocation(context.theGreatIlluminaryAbandonedLaboratory)).toBeFalse();
            });
        });
    });
});
