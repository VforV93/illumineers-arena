describe('Ratigan Raging Rat', function () {
    integration(function (contextRef) {
        describe('[NOTHING CAN STAND IN MY WAY] While this character has damage, he gets +2 Strength.', function () {
            describe('when undamaged', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: ['ratigan_raging rat']
                        },
                        player2: {}
                    });
                });

                it('should have base strength when undamaged', function () {
                    const { context } = contextRef;

                    expect(context.ratiganRagingRat.getStrength()).toBe(1);
                });
            });

            describe('when damaged', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            character: [{ card: 'ratigan_raging rat', damage: 1 }]
                        },
                        player2: {}
                    });
                });

                it('should have +2 strength when damaged', function () {
                    const { context } = contextRef;

                    expect(context.ratiganRagingRat.getStrength()).toBe(3);
                });
            });
        });
    });
});
