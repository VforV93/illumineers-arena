describe('Elsa\'s Ice Palace - Place of Solitude', function () {
    integration(function (contextRef) {
        describe('[ETERNAL WINTER] When you play this location, choose an exerted character. While this location is in play, that character can\'t ready at the start of their turn.', function () {
            describe('when targeting an opposing exerted character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['elsa\'s ice palace_place of solitude'],
                            inkwell: 10
                        },
                        player2: {
                            character: [{ card: 'flounder_voice of reason', exerted: true }]
                        }
                    });
                });

                it('should prevent the chosen character from readying at the start of their turn', function () {
                    const { context } = contextRef;

                    // Play Elsa's Ice Palace
                    context.player1.clickCard(context.elsasIcePalacePlaceOfSolitude);
                    context.player1.clickPrompt('Play Elsa\'s Ice Palace');

                    // Target Flounder (exerted)
                    context.player1.clickCard(context.flounderVoiceOfReason);

                    expect(context.flounderVoiceOfReason.exerted).toBe(true);

                    // Pass both turns — at start of player2's turn, Flounder would normally ready but can't
                    context.player1.passAction();
                    context.player2.passAction();

                    // Flounder is still exerted — restriction prevented readying
                    expect(context.flounderVoiceOfReason.exerted).toBe(true);
                });
            });

            describe('when the ice palace is not in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            inkwell: 10
                        },
                        player2: {
                            character: [{ card: 'flounder_voice of reason', exerted: true }]
                        }
                    });
                });

                it('should allow the character to ready normally without the location', function () {
                    const { context } = contextRef;

                    expect(context.flounderVoiceOfReason.exerted).toBe(true);

                    context.player1.passAction();
                    context.player2.passAction();

                    // Flounder readied normally at start of player2's turn
                    expect(context.flounderVoiceOfReason.exerted).toBe(false);
                });
            });
        });
    });
});
