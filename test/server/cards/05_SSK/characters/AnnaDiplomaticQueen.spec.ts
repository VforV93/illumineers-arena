describe('Anna Diplomatic Queen', function () {
    integration(function (contextRef) {
        describe('[ROYAL RESOLUTION] When you play this character, you may pay 2 to choose one: • Each opponent chooses and discards a card. • Chosen character gets +2 strength this turn. • Banish chosen damaged character.', function () {
            describe('when triggering the ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['anna_diplomatic queen'],
                            inkwell: 10
                        },
                        player2: {
                            hand: ['elsa_snow queen']
                        }
                    });
                });

                it('should pay 2 and let each opponent discard a card', function () {
                    const { context } = contextRef;

                    const inkBefore = context.player1.exertedInkCount;

                    context.player1.clickCard(context.annaDiplomaticQueen);
                    context.player1.clickPrompt('Play Anna');

                    // Optional: trigger or pass
                    context.player1.clickPrompt('Trigger');

                    // Pay 2 ink (auto), then choose modal effect
                    context.player1.clickPrompt('Each opponent chooses and discards a card');

                    // Player 2 selects a card from their hand to discard
                    context.player2.clickCard(context.elsaSnowQueen);

                    // Elsa should be discarded
                    expect(context.elsaSnowQueen).toBeInZone('discard');
                    // 3 for Anna + 2 for ability
                    expect(context.player1.exertedInkCount).toBe(inkBefore + 5);
                });
            });

            describe('when passing the ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['anna_diplomatic queen'],
                            inkwell: 10
                        },
                        player2: {
                            hand: ['elsa_snow queen']
                        }
                    });
                });

                it('should not pay any extra ink and not affect opponents when passing', function () {
                    const { context } = contextRef;

                    context.player1.clickCard(context.annaDiplomaticQueen);
                    context.player1.clickPrompt('Play Anna');

                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen).toBeInZone('hand');
                    // Only 3 for Anna
                    expect(context.player1.exertedInkCount).toBe(3);
                });
            });
        });
    });
});
