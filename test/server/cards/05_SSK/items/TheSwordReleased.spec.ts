describe('The Sword Released', function () {
    integration(function (contextRef) {
        describe('[POWER APPOINTED] At the start of your turn, if you have a character with more strength than each opposing character, each opponent loses 1 lore and you gain 1 lore.', function () {
            describe('when you have the strongest character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['the sword released'],
                            character: ['yzma_scary beyond all reason'],
                            lore: 0
                        },
                        player2: {
                            character: ['elsa_snow queen'],
                            lore: 3
                        }
                    });
                });

                it('should make the opponent lose 1 lore and gain 1 lore at start of your turn', function () {
                    const { context } = contextRef;

                    context.player1.passAction();
                    context.player2.passAction();

                    expect(context.player1.lore).toBe(1);
                    expect(context.player2.lore).toBe(2);
                });
            });

            describe('when opponent has the strongest character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['the sword released'],
                            character: ['elsa_snow queen'],
                            lore: 0
                        },
                        player2: {
                            character: ['yzma_scary beyond all reason'],
                            lore: 3
                        }
                    });
                });

                it('should not change lore when opponent has higher strength', function () {
                    const { context } = contextRef;

                    context.player1.passAction();
                    context.player2.passAction();

                    expect(context.player1.lore).toBe(0);
                    expect(context.player2.lore).toBe(3);
                });
            });
        });
    });
});
