describe('Belle of the Ball', function () {
    integration(function (contextRef) {
        describe('[USHERED INTO THE PARTY] When you play this character, your other characters gain Ward until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['belle_of the ball'],
                        character: ['elsa_snow queen'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['stitch_team underdog'],
                        inkwell: 5
                    }
                });
            });

            it('should grant Ward to other characters, preventing opponents from targeting them', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.belleOfTheBall);
                context.player1.clickPrompt('Play Belle');

                context.player1.passAction();

                // Player2 plays Stitch whose ability can target any character
                context.player2.clickCard(context.stitchTeamUnderdog);
                context.player2.clickPrompt('Play Stitch');

                // Elsa has Ward → not selectable by player2 (the opponent)
                expect(context.player2).not.toBeAbleToSelect(context.elsaSnowQueen);

                context.player2.clickPrompt('Choose nothing');
            });
        });
    });
});
