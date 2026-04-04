describe('King of Hearts - Picky Ruler', function() {
    integration(function(contextRef) {
        describe('[OBJECTIONABLE STATE] Damaged characters can\'t challenge your characters', function() {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [
                            'king of hearts_picky ruler',
                            { card: 'elsa_snow queen', exerted: true }
                        ]
                    },
                    player2: {
                        character: [
                            { card: 'maleficent_monstrous dragon', damage: 2 },
                            'stitch_carefree surfer'
                        ]
                    }
                });
            });

            it('should prevent damaged opponent characters from challenging your characters', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Maleficent is damaged — should NOT be able to challenge player1's characters
                context.player2.clickCard(context.maleficentMonstrousDragon);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Quest',
                    'Cancel'
                ]);
            });

            it('should allow undamaged opponent characters to challenge normally', function () {
                const { context } = contextRef;

                // Pass to opponent's turn
                context.player1.passAction();

                // Stitch is NOT damaged — should be able to challenge
                context.player2.clickCard(context.stitchCarefreeSurfer);
                expect(context.player2).toHaveEnabledPromptButtons([
                    'Challenge',
                    'Quest',
                    'Cancel'
                ]);
            });
        });
    });
});
