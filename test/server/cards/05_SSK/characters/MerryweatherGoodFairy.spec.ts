describe('Merryweather Good Fairy', function () {
    integration(function (contextRef) {
        describe('[RAY OF HOPE] When you play this character, you may pay 1 ink to give chosen character +2 Strength this turn.', function () {
            describe('when paying the cost', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['merryweather_good fairy'],
                            character: ['elsa_snow queen'],
                            inkwell: 5
                        },
                        player2: {}
                    });
                });

                it('should give chosen character +2 strength when paying 1 ink', function () {
                    const { context } = contextRef;

                    const baseStrength = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.merryweatherGoodFairy);
                    context.player1.clickPrompt('Play Merryweather');

                    // Optional ability
                    expect(context.player1).toHavePrompt('[RAY OF HOPE] When you play this character, you may pay 1<INK_COST> to give chosen character +2<STRENGTH> this turn.');
                    context.player1.clickPrompt('Trigger');

                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength + 2);
                });
            });

            describe('when passing the ability', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['merryweather_good fairy'],
                            character: ['elsa_snow queen'],
                            inkwell: 1
                        },
                        player2: {}
                    });
                });

                it('should not give strength boost when passing', function () {
                    const { context } = contextRef;

                    const baseStrength = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.merryweatherGoodFairy);
                    context.player1.clickPrompt('Play Merryweather');

                    context.player1.clickPrompt('Pass');

                    expect(context.elsaSnowQueen.getStrength()).toBe(baseStrength);
                });
            });
        });
    });
});
