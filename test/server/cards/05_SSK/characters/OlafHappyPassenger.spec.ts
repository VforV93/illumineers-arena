describe('Olaf Happy Passenger', function () {
    integration(function (contextRef) {
        describe('[CLEAR THE PATH] For each exerted character opponents have in play, you pay 1 less to play this character.', function () {
            describe('when no opposing characters are exerted', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['olaf_happy passenger'],
                            inkwell: 9
                        },
                        player2: {
                            character: ['basil_practiced detective']
                        }
                    });
                });

                it('should be playable at full cost (9 ink) with no exerted opposing characters', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.olafHappyPassenger);
                    context.player1.clickPrompt('Play Olaf');

                    expect(context.olafHappyPassenger).toBeInZone('character');
                });
            });

            describe('when opposing characters are exerted', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['olaf_happy passenger'],
                            inkwell: 6
                        },
                        player2: {
                            character: [
                                { card: 'basil_practiced detective', exerted: true },
                                { card: 'elsa_snow queen', exerted: true },
                                { card: 'doc_bold knight', exerted: true }
                            ]
                        }
                    });
                });

                it('should reduce cost by 1 per exerted opposing character (3 chars = 3 less, 9-3=6 ink needed)', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.olafHappyPassenger);
                    context.player1.clickPrompt('Play Olaf');

                    expect(context.olafHappyPassenger).toBeInZone('character');
                });
            });
        });
    });
});
