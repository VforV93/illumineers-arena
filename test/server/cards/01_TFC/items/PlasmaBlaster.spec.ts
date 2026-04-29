describe('Plasma Blaster', function () {
    integration(function (contextRef) {
        describe('[QUICK SHOT] exert + 2 ink to deal 1 damage to chosen character', function () {
            describe('when activated targeting an opposing character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['plasma blaster'],
                            inkwell: 2
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should deal 1 damage to the chosen character', function () {
                    const { context } = contextRef;

                    expect(context.elsaSnowQueen.damage).toBe(0);

                    context.player1.clickCard(context.plasmaBlaster);
                    context.player1.clickPrompt('[QUICK SHOT] <EXERT>, 2 <INK_COST> — Deal 1 damage to chosen character.');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.damage).toBe(1);
                    expect(context.plasmaBlaster.exerted).toBe(true);
                    expect(context.player1.exertedInkCount).toBe(2);
                });
            });

            describe('when not enough ink', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            item: ['plasma blaster'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should not allow activating the ability without enough ink', function () {
                    const { context } = contextRef;

                    expect(context.player1).not.toBeAbleToSelect(context.plasmaBlaster);
                });
            });
        });
    });
});
