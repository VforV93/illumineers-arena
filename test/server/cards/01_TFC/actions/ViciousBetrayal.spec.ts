describe('Vicious Betrayal', function () {
    integration(function (contextRef) {
        describe('[VICIOUS BETRAYAL] chosen character gets +2, or +3 if a Villain', function () {
            describe('when targeting a non-Villain character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['vicious betrayal'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['elsa_snow queen']
                        }
                    });
                });

                it('should give non-Villain +2 strength this turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.viciousBetrayal);
                    context.player1.clickPrompt('Play Vicious Betrayal');
                    context.player1.clickCard(context.elsaSnowQueen);

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore + 2);
                    expect(context.viciousBetrayal).toBeInZone('discard');
                });

                it('should restore strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.elsaSnowQueen.getStrength();

                    context.player1.clickCard(context.viciousBetrayal);
                    context.player1.clickPrompt('Play Vicious Betrayal');
                    context.player1.clickCard(context.elsaSnowQueen);

                    context.player1.passAction();

                    expect(context.elsaSnowQueen.getStrength()).toBe(strengthBefore);
                });
            });

            describe('when targeting a Villain character', function () {
                beforeEach(function () {
                    return contextRef.setupTestAsync({
                        phase: 'action',
                        player1: {
                            hand: ['vicious betrayal'],
                            inkwell: 1
                        },
                        player2: {
                            character: ['captain hook_forceful duelist']
                        }
                    });
                });

                it('should give Villain +3 strength this turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.captainHookForcefulDuelist.getStrength();

                    context.player1.clickCard(context.viciousBetrayal);
                    context.player1.clickPrompt('Play Vicious Betrayal');
                    context.player1.clickCard(context.captainHookForcefulDuelist);

                    expect(context.captainHookForcefulDuelist.getStrength()).toBe(strengthBefore + 3);
                });

                it('should restore strength at end of turn', function () {
                    const { context } = contextRef;

                    const strengthBefore = context.captainHookForcefulDuelist.getStrength();

                    context.player1.clickCard(context.viciousBetrayal);
                    context.player1.clickPrompt('Play Vicious Betrayal');
                    context.player1.clickCard(context.captainHookForcefulDuelist);

                    context.player1.passAction();

                    expect(context.captainHookForcefulDuelist.getStrength()).toBe(strengthBefore);
                });
            });
        });
    });
});
