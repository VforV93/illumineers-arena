describe('Pete Games Referee', function () {
    integration(function (contextRef) {
        describe('[BLOW THE WHISTLE] When you play this character, opponents can\'t play actions until the start of your next turn.', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        hand: ['pete_games referee'],
                        inkwell: 5
                    },
                    player2: {
                        hand: ['fire the cannons!', 'elsa_snow queen'],
                        inkwell: 10
                    }
                });
            });

            it('should prevent opponent from playing actions until start of next turn', function () {
                const { context } = contextRef;

                context.player1.clickCard(context.peteGamesReferee);
                context.player1.clickPrompt('Play Pete');

                context.player1.passAction();

                // Player2 cannot play action cards
                expect(context.player2).not.toBeAbleToSelect(context.fireTheCannons);
                // Player2 can still play characters
                expect(context.player2).toBeAbleToSelect(context.elsaSnowQueen);
            });
        });
    });
});
