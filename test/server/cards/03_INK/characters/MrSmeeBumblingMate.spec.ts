describe('Mr. Smee Bumbling Mate', function () {
    integration(function (contextRef) {
        describe('[OH DEAR, DEAR, DEAR] At the end of your turn, if exerted and no Captain in play, deal 1 damage to self', function () {
            describe('when exerted and no Captain character in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'mr. smee_bumbling mate', exerted: true }]
                        },
                        player2: {}
                    });
                });

                it('should deal 1 damage to itself at end of turn when exerted and no Captain', function () {
                    const { context } = contextRef;

                    expect(context.mrSmeeBumblingMate.exerted).toBe(true);
                    expect(context.mrSmeeBumblingMate.damage).toBe(0);

                    context.player1.passAction();

                    // After player1's turn ends, Mr Smee deals 1 to himself
                    expect(context.mrSmeeBumblingMate.damage).toBe(1);
                });
            });

            describe('when exerted but a Captain character is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [
                                { card: 'mr. smee_bumbling mate', exerted: true },
                                'captain hook_forceful duelist'
                            ]
                        },
                        player2: {}
                    });
                });

                it('should not deal damage when a Captain is in play', function () {
                    const { context } = contextRef;

                    expect(context.mrSmeeBumblingMate.exerted).toBe(true);

                    context.player1.passAction();

                    expect(context.mrSmeeBumblingMate.damage).toBe(0);
                });
            });

            describe('when not exerted at end of turn', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mr. smee_bumbling mate']
                        },
                        player2: {}
                    });
                });

                it('should not deal damage when not exerted', function () {
                    const { context } = contextRef;

                    expect(context.mrSmeeBumblingMate.exerted).toBe(false);

                    context.player1.passAction();

                    expect(context.mrSmeeBumblingMate.damage).toBe(0);
                });
            });
        });
    });
});
