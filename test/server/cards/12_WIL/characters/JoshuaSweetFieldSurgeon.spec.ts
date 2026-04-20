describe('Joshua Sweet Field Surgeon', function () {
    integration(function (contextRef) {
        describe('[No Patience] - when this character is challenged, opponent discards a card', function () {
            beforeEach(function () {
                return contextRef.setupTestAsync({
                    phase: 'action',
                    player1: {
                        character: [{ card: 'joshua sweet_field surgeon', exerted: true }],
                        inkwell: 5
                    },
                    player2: {
                        character: ['basil_practiced detective'],  // 2/1, no when-played ability
                        hand: ['elsa_snow queen', 'pete_games referee'],
                        inkwell: 5
                    }
                });
            });

            it('should force opponent to discard a card when challenged', function () {
                const { context } = contextRef;

                // Player 1 passes, player 2 challenges Joshua
                context.player1.passAction();
                context.player2.clickCard(context.basilPracticedDetective);
                context.player2.clickPrompt('Challenge');
                context.player2.clickCard(context.joshuaSweetFieldSurgeon);

                // No Patience triggers: player2 must discard a card from hand
                expect(context.player2).toBeAbleToSelect(context.elsaSnowQueen);
                context.player2.clickCard(context.elsaSnowQueen);

                expect(context.elsaSnowQueen).toBeInZone('discard');
            });
        });
    });
});
