describe('Mickey Mouse Enthusiastic Dancer', function () {
    integration(function (contextRef) {
        describe('[PERFECT PARTNERS] While you have a character named Minnie Mouse in play, this character gets +2 Strength.', function () {
            describe('when Minnie Mouse is in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_enthusiastic dancer', 'minnie mouse_dazzling dancer']
                        },
                        player2: {}
                    });
                });

                it('should have +2 strength with Minnie in play', function () {
                    const { context } = contextRef;

                    // Base S=2, +2 from Minnie = 4
                    expect(context.mickeyMouseEnthusiasticDancer.getStrength()).toBe(4);
                });
            });

            describe('when Minnie Mouse is not in play', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['mickey mouse_enthusiastic dancer']
                        },
                        player2: {}
                    });
                });

                it('should have base strength without Minnie in play', function () {
                    const { context } = contextRef;

                    expect(context.mickeyMouseEnthusiasticDancer.getStrength()).toBe(2);
                });
            });
        });
    });
});
