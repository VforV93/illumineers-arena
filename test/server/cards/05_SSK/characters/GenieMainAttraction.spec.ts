describe('Genie Main Attraction', function () {
    integration(function (contextRef) {
        describe('[PHENOMENAL SHOWMAN] While this character is exerted, opposing characters can\'t ready at the start of their turn.', function () {
            describe('when Genie is exerted', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'genie_main attraction', exerted: true }]
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', exerted: true }]
                        }
                    });
                });

                it('should prevent opposing characters from readying at start of their turn', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    // Player2's ready step fires, but Elsa can't ready because Genie is exerted
                    expect(context.elsaSnowQueen.exerted).toBe(true);
                });
            });

            describe('when Genie is not exerted', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['genie_main attraction']
                        },
                        player2: {
                            character: [{ card: 'elsa_snow queen', exerted: true }]
                        }
                    });
                });

                it('should allow opposing characters to ready normally at start of their turn', function () {
                    const { context } = contextRef;

                    context.player1.passAction();

                    // Player2's ready step fires, Elsa readies normally since Genie is not exerted
                    expect(context.elsaSnowQueen.exerted).toBe(false);
                });
            });
        });
    });
});
